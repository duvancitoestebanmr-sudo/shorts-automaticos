// Vuelve a renderizar un video ya producido (mismo guion y misma voz), sin gastar créditos.
// Uso: npm run re-render -- produccion/videos/<carpeta>
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { renderizar } from "./render";
import type { PropsVideo } from "../src/auto/tipos";

async function main() {
  const carpeta = process.argv[2];
  if (!carpeta) throw new Error("Indica la carpeta del video.");
  const props = JSON.parse(await readFile(path.join(carpeta, "props.json"), "utf8")) as PropsVideo;
  const mp4 = path.join(carpeta, "video.mp4");
  const audio = props.audio ? path.join("public", props.audio) : null;
  // La voz se borra de public/ después de cada render: se recupera del video anterior
  if (audio && !existsSync(audio)) {
    await mkdir(path.dirname(audio), { recursive: true });
    execFileSync(process.execPath, [path.join("node_modules", "@remotion", "cli", "remotion-cli.js"), "ffmpeg", "-v", "error", "-i", mp4, "-vn", "-c:a", "libmp3lame", "-q:a", "2", "-y", audio], { stdio: "inherit" });
  }
  const temporal = path.join(carpeta, "video-nuevo.mp4");
  await renderizar(props, temporal);
  await rm(mp4);
  await (await import("node:fs/promises")).rename(temporal, mp4);
  if (audio) await rm(audio, { force: true });
  console.log(`Listo: ${mp4}`);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
