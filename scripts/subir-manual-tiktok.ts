// Programa a mano cualquier video en una cuenta de TikTok por medio de Buffer.
// Lo usa la skill "publicar-en-redes". Los textos van en un JSON para evitar problemas con comillas y tildes.
// Uso: node --env-file=.env --import tsx scripts/subir-manual-tiktok.ts <datos.json> [--prueba]
// datos.json:
// {
//   "archivo": "C:/ruta/video.mp4",
//   "cuenta": "curi",                // parte del nombre del canal en Buffer
//   "titulo": "Título corto",
//   "descripcion": "Texto",
//   "hashtags": ["curiosidades"],
//   "hora": "2026-12-17T19:30"       // hora Colombia; obligatoria (Buffer programa, no publica en el acto)
// }
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { programarTikTok, tiktokConfigurado } from "./tiktok";

type Datos = { archivo: string; cuenta?: string; titulo: string; descripcion?: string; hashtags?: string[]; hora: string };

async function main() {
  const rutaDatos = process.argv[2];
  const prueba = process.argv.includes("--prueba");
  if (!rutaDatos) throw new Error("Falta la ruta del JSON con los datos.");
  const d = JSON.parse(await readFile(rutaDatos, "utf8")) as Datos;
  if (!existsSync(d.archivo)) throw new Error(`No existe el archivo: ${d.archivo}`);
  if (!d.titulo) throw new Error("Falta el título.");
  if (!tiktokConfigurado()) throw new Error("Falta BUFFER_API_KEY en olfato-perro/.env.");
  if (!d.hora) throw new Error("Falta la hora (2026-12-17T19:30).");
  const f = new Date(`${d.hora.length === 16 ? d.hora + ":00" : d.hora}-05:00`);
  if (isNaN(f.getTime()) || f.getTime() < Date.now() + 5 * 60000) throw new Error(`Hora no válida o ya pasó: ${d.hora}`);

  const guion = { titulo: d.titulo, descripcion: d.descripcion ?? "", hashtags: d.hashtags ?? [] };
  if (prueba) {
    console.log(`OK (prueba) TikTok ${d.cuenta ?? "curi"}: "${d.titulo}", ${d.hora} Colombia, ${guion.hashtags.length} hashtags`);
    return;
  }
  const id = await programarTikTok(d.archivo, guion, f, d.cuenta);
  console.log(`OK TikTok (${d.cuenta ?? "curi"}) programado ${d.hora} Colombia, id Buffer: ${id}`);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
