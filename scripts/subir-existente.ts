// Sube a YouTube (como privado) un video ya producido.
// Uso: npm run subir -- produccion/videos/<carpeta>
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { subirVideo } from "./youtube";
import type { Guion } from "../src/auto/tipos";

async function main() {
  const carpeta = process.argv[2];
  if (!carpeta) throw new Error("Indica la carpeta del video.");
  const guion = JSON.parse(await readFile(path.join(carpeta, "guion.json"), "utf8")) as Guion;
  const id = await subirVideo(path.join(carpeta, "video.mp4"), guion);
  console.log(`Subido como privado: https://studio.youtube.com/video/${id}/edit`);

  // Anota el id en el historial
  const historial = JSON.parse(await readFile("produccion/historial.json", "utf8")) as { carpeta: string; youtubeId: string | null }[];
  const fila = historial.find((h) => path.normalize(h.carpeta) === path.normalize(carpeta));
  if (fila) {
    fila.youtubeId = id;
    await writeFile("produccion/historial.json", JSON.stringify(historial, null, 2));
  }
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
