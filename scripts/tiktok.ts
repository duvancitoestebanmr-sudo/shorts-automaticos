// Programa el video en TikTok por medio de Buffer, a la misma hora que en YouTube.
// Necesita BUFFER_API_KEY (con permisos para leer la cuenta, subir archivos y crear publicaciones).
import { readFile } from "node:fs/promises";
import type { Guion } from "../src/auto/tipos";

const API = "https://api.buffer.com";
const SUBIDAS = "https://uploads.buffer.com/uploads";

export const tiktokConfigurado = () => !!process.env.BUFFER_API_KEY;

const autorizacion = () => ({ Authorization: `Bearer ${process.env.BUFFER_API_KEY}` });

async function consultar<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch(API, {
    method: "POST",
    headers: { ...autorizacion(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const cuerpo = (await r.json().catch(() => ({}))) as { data?: T; errors?: { message: string }[] };
  if (!r.ok || cuerpo.errors?.length || !cuerpo.data) {
    throw new Error(`Buffer respondió ${r.status}: ${cuerpo.errors?.map((e) => e.message).join("; ") ?? "sin datos"}`);
  }
  return cuerpo.data;
}

// Cuenta de TikTok a la que van los videos automáticos (parte del nombre en Buffer).
const CUENTA = (process.env.TIKTOK_CUENTA || "curi").toLowerCase();

type Canal = { id: string; service: string; name?: string; displayName?: string };

/** Busca en Buffer el canal de TikTok de CUENTA. Si hay varios y ninguno coincide, no publica en otro. */
async function canalTikTok(cuenta = CUENTA): Promise<{ organizacion: string; canal: string }> {
  const tiktoks: (Canal & { organizacion: string })[] = [];
  const { account } = await consultar<{ account: { organizations: { id: string }[] } }>(
    "query { account { organizations { id } } }",
  );
  for (const { id } of account.organizations) {
    const { channels } = await consultar<{ channels: Canal[] }>(
      "query Canales($input: ChannelsInput!) { channels(input: $input) { id service name displayName } }",
      { input: { organizationId: id } },
    );
    tiktoks.push(...channels.filter((c) => c.service === "tiktok").map((c) => ({ ...c, organizacion: id })));
  }
  const elegido =
    tiktoks.find((c) => `${c.name ?? ""} ${c.displayName ?? ""}`.toLowerCase().includes(cuenta)) ??
    (cuenta === "curi" && tiktoks.length === 1 ? tiktoks[0] : undefined);
  if (!elegido) {
    throw new Error(tiktoks.length ? `Ningún canal de TikTok en Buffer coincide con "${cuenta}".` : "No hay ningún canal de TikTok conectado en Buffer.");
  }
  return { organizacion: elegido.organizacion, canal: elegido.id };
}

async function subirArchivo(archivo: string, organizacion: string): Promise<string> {
  const bytes = await readFile(archivo);
  const b64 = (s: string) => Buffer.from(s).toString("base64");
  const r = await fetch(SUBIDAS, {
    method: "POST",
    headers: {
      ...autorizacion(),
      "Tus-Resumable": "1.0.0",
      "Content-Type": "application/offset+octet-stream",
      "Upload-Length": String(bytes.length),
      "Upload-Metadata": `filename ${b64("video.mp4")},organizationId ${b64(organizacion)}`,
    },
    body: bytes,
  });
  const texto = await r.text();
  if (r.status !== 201) throw new Error(`Buffer no aceptó el video (${r.status}): ${texto.slice(0, 300)}`);
  return (JSON.parse(texto) as { id: string }).id;
}

/** Deja el video programado en TikTok. Devuelve el id de la publicación en Buffer. */
export async function programarTikTok(
  archivo: string,
  guion: Pick<Guion, "titulo" | "descripcion" | "hashtags">,
  publicarEn: Date,
  cuenta?: string,
): Promise<string> {
  const { organizacion, canal } = await canalTikTok(cuenta);
  const assetId = await subirArchivo(archivo, organizacion);
  const hashtags = guion.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ");

  const { createPost } = await consultar<{ createPost: { post?: { id: string }; message?: string } }>(
    `mutation Programar($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess { post { id } }
        ... on MutationError { message }
      }
    }`,
    {
      input: {
        channelId: canal,
        text: [guion.titulo, guion.descripcion, hashtags, "no olvides seguirme"].filter(Boolean).join("\n\n"),
        schedulingType: "automatic",
        mode: "customScheduled",
        dueAt: publicarEn.toISOString(),
        needsApproval: false,
        aiAssisted: true,
        assets: [{ video: { id: assetId } }],
        metadata: { tiktok: { isAiGenerated: true } },
      },
    },
  );
  if (!createPost.post) throw new Error(`Buffer no programó el video: ${createPost.message ?? "sin detalle"}`);
  return createPost.post.id;
}
