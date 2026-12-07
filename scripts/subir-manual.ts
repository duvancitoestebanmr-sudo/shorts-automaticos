// Sube a mano cualquier video al canal de YouTube "Esteban Char".
// Lo usa la skill "publicar-en-redes". Los textos van en un JSON para evitar problemas con comillas y tildes.
// Uso: node --env-file=.env --import tsx scripts/subir-manual.ts <datos.json> [--prueba]
// datos.json:
// {
//   "archivo": "C:/ruta/video.mp4",
//   "titulo": "Título (máx. 100)",
//   "descripcion": "Descripción",
//   "hashtags": ["curiosidades", "datoscuriosos"],
//   "modo": "publico" | "privado" | "programado",
//   "hora": "2026-12-07T12:30"   // hora Colombia, solo si modo = programado
// }
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { google } from "googleapis";
import { clienteOAuth } from "./youtube";

type Datos = { archivo: string; titulo: string; descripcion?: string; hashtags?: string[]; modo?: "publico" | "privado" | "programado"; hora?: string };

async function main() {
  const rutaDatos = process.argv[2];
  const prueba = process.argv.includes("--prueba");
  if (!rutaDatos) throw new Error("Falta la ruta del JSON con los datos.");
  const d = JSON.parse(await readFile(rutaDatos, "utf8")) as Datos;
  if (!existsSync(d.archivo)) throw new Error(`No existe el archivo: ${d.archivo}`);
  if (!d.titulo) throw new Error("Falta el título.");
  if (!process.env.YT_REFRESH_TOKEN) throw new Error("Falta YT_REFRESH_TOKEN en olfato-perro/.env (npm run autorizar-youtube).");

  const modo = d.modo ?? "privado";
  let publishAt: string | undefined;
  if (modo === "programado") {
    if (!d.hora) throw new Error("Modo programado necesita una hora (2026-12-07T12:30).");
    const f = new Date(`${d.hora.length === 16 ? d.hora + ":00" : d.hora}-05:00`);
    if (isNaN(f.getTime()) || f.getTime() < Date.now() + 5 * 60000) throw new Error(`Hora no válida o ya pasó: ${d.hora}`);
    publishAt = f.toISOString();
  }

  const hashtags = (d.hashtags ?? []).map((h) => (h.startsWith("#") ? h : `#${h}`));
  const descripcion = [d.descripcion ?? "", hashtags.join(" ")].filter(Boolean).join("\n\n");

  if (prueba) {
    console.log(`OK (prueba) YouTube: "${d.titulo.slice(0, 100)}", ${modo}${publishAt ? " " + d.hora + " Colombia" : ""}, ${hashtags.length} hashtags`);
    return;
  }

  const auth = clienteOAuth();
  auth.setCredentials({ refresh_token: process.env.YT_REFRESH_TOKEN });
  const youtube = google.youtube({ version: "v3", auth });
  const res = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: d.titulo.slice(0, 100),
        description: descripcion,
        tags: hashtags.map((h) => h.slice(1)),
        categoryId: "27",
        defaultLanguage: "es",
        defaultAudioLanguage: "es",
      },
      status: {
        privacyStatus: modo === "publico" ? "public" : "private",
        ...(publishAt ? { publishAt } : {}),
        selfDeclaredMadeForKids: false,
        containsSyntheticMedia: true,
      },
    },
    media: { body: createReadStream(d.archivo) },
  });
  if (!res.data.id) throw new Error("YouTube no devolvió el id del video.");
  console.log(`OK YouTube (${modo}): https://youtube.com/shorts/${res.data.id}  |  editar: https://studio.youtube.com/video/${res.data.id}/edit`);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
