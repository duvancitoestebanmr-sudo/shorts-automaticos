// Sube a Facebook un video ya producido. Sin hora, queda como borrador en tu página.
// Uso: npm run subir-facebook -- produccion/videos/<carpeta> [2026-12-03T17:00:00Z]
import { readFile } from "node:fs/promises";
import path from "node:path";
import { subirReel } from "./facebook";
import type { Guion } from "../src/auto/tipos";

async function main() {
  const [carpeta, hora] = process.argv.slice(2);
  if (!carpeta) throw new Error("Indica la carpeta del video.");
  const guion = JSON.parse(await readFile(path.join(carpeta, "guion.json"), "utf8")) as Guion;
  const id = await subirReel(path.join(carpeta, "video.mp4"), guion, hora ? new Date(hora) : undefined);
  console.log(`Listo en Facebook (${hora ? "programado" : "borrador"}), id ${id}`);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
