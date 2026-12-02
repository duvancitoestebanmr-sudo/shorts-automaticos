// Sube un video como Reel a tu página de Facebook, programado a la misma hora que en YouTube.
// Necesita FB_PAGE_ID y FB_PAGE_TOKEN (token de página permanente).
import { readFile, stat } from "node:fs/promises";
import type { Guion } from "../src/auto/tipos";

const VERSION = process.env.FB_GRAPH_VERSION ?? "v24.0";
const GRAPH = `https://graph.facebook.com/${VERSION}`;

export const facebookConfigurado = () => !!(process.env.FB_PAGE_ID && process.env.FB_PAGE_TOKEN);

async function graph(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  const r = await fetch(url, init);
  const datos = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok || datos.error) {
    const e = datos.error as { message?: string; code?: number } | undefined;
    throw new Error(`Facebook respondió ${r.status}: ${e?.message ?? JSON.stringify(datos).slice(0, 300)}`);
  }
  return datos;
}

/**
 * Con publicarEn el Reel queda programado; sin él, queda como borrador en tu página.
 * Devuelve el id del video en Facebook.
 */
export async function subirReel(archivo: string, guion: Guion, publicarEn?: Date): Promise<string> {
  const pagina = process.env.FB_PAGE_ID;
  const token = process.env.FB_PAGE_TOKEN;
  if (!pagina || !token) throw new Error("Faltan FB_PAGE_ID y FB_PAGE_TOKEN.");

  // 1. Iniciar la subida
  const inicio = await graph(`${GRAPH}/${pagina}/video_reels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ upload_phase: "start", access_token: token }),
  });
  const videoId = String(inicio.video_id);
  const uploadUrl = String(inicio.upload_url);

  // 2. Enviar el archivo
  const bytes = await readFile(archivo);
  const { size } = await stat(archivo);
  await graph(uploadUrl, {
    method: "POST",
    headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(size) },
    body: bytes,
  });

  // 3. Terminar: programado o borrador
  const hashtags = guion.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");
  const params: Record<string, string> = {
    upload_phase: "finish",
    video_id: videoId,
    access_token: token,
    title: guion.titulo.slice(0, 100),
    description: `${guion.titulo}\n\n${guion.descripcion}\n\n${hashtags}`,
  };
  if (publicarEn) {
    params.video_state = "SCHEDULED";
    params.scheduled_publish_time = String(Math.floor(publicarEn.getTime() / 1000));
  } else {
    params.video_state = "DRAFT";
  }
  await graph(`${GRAPH}/${pagina}/video_reels`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  return videoId;
}
