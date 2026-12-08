// Prueba las imágenes de IA con un guion ya hecho.
// Uso: npm run probar-imagenes -- produccion/videos/<carpeta> [cuántas]
import { readFile } from "node:fs/promises";
import path from "node:path";
import { generarImagenes } from "./imagenes";
import type { Guion } from "../src/auto/tipos";

async function main() {
  const carpeta = process.argv[2];
  const cuantas = Number(process.argv[3] ?? 0);
  const guion = JSON.parse(await readFile(path.join(carpeta, "guion.json"), "utf8")) as Guion;
  if (cuantas) guion.escenas = guion.escenas.slice(0, cuantas);
  console.log(JSON.stringify(await generarImagenes(guion, "public/auto", "prueba-ia"), null, 1));
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
