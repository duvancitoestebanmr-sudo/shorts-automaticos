// Sube un video a YouTube como PRIVADO para revisarlo antes de publicarlo.
import { createReadStream } from "node:fs";
import { google } from "googleapis";
import type { Guion } from "../src/auto/tipos";

export function clienteOAuth() {
  const id = process.env.YT_CLIENT_ID;
  const secreto = process.env.YT_CLIENT_SECRET;
  if (!id || !secreto) throw new Error("Faltan YT_CLIENT_ID y YT_CLIENT_SECRET.");
  return new google.auth.OAuth2(id, secreto, "http://localhost:53682/callback");
}

// Pone la portada. YouTube solo lo permite en canales verificados con teléfono.
export async function ponerPortada(videoId: string, imagen: string) {
  const auth = clienteOAuth();
  auth.setCredentials({ refresh_token: process.env.YT_REFRESH_TOKEN });
  const youtube = google.youtube({ version: "v3", auth });
  await youtube.thumbnails.set({ videoId, media: { mimeType: "image/jpeg", body: createReadStream(imagen) } });
}

// Sin publicarEn queda privado; con publicarEn, YouTube lo hace público solo a esa hora.
export async function subirVideo(
  archivo: string,
  guion: Pick<Guion, "titulo" | "descripcion" | "hashtags">,
  publicarEn?: Date,
  categoria = "27", // Educación
): Promise<string> {
  const refresh = process.env.YT_REFRESH_TOKEN;
  if (!refresh) throw new Error("Falta YT_REFRESH_TOKEN (ejecuta: npm run autorizar-youtube).");
  const auth = clienteOAuth();
  auth.setCredentials({ refresh_token: refresh });
  const youtube = google.youtube({ version: "v3", auth });

  const hashtags = guion.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`));
  const res = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: guion.titulo.slice(0, 100),
        description: `${guion.descripcion}\n\n${hashtags.join(" ")} #shorts\n\nno olvides seguirme`,
        tags: hashtags.map((h) => h.slice(1)),
        categoryId: categoria,
        defaultLanguage: "es",
        defaultAudioLanguage: "es",
      },
      status: {
        privacyStatus: "private", // privado hasta la hora programada (o hasta que tú lo publiques)
        ...(publicarEn ? { publishAt: publicarEn.toISOString() } : {}),
        selfDeclaredMadeForKids: false,
        containsSyntheticMedia: true, // voz generada con IA
      },
    },
    media: { body: createReadStream(archivo) },
  });
  const id = res.data.id;
  if (!id) throw new Error("YouTube no devolvió el id del video.");
  return id;
}
