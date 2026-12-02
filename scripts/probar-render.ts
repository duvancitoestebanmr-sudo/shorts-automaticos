// Prueba el render automático con el guion de ejemplo (sin llamar a ninguna API).
// Uso: npm run probar-render
import { mkdir } from "node:fs/promises";
import { PROPS_EJEMPLO } from "../src/auto/ejemplo";
import { renderizar } from "./render";

async function main() {
  await mkdir("out", { recursive: true });
  await renderizar(PROPS_EJEMPLO, "out/prueba-auto.mp4");
  console.log("Listo: out/prueba-auto.mp4");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
