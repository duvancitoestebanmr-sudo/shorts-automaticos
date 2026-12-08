// Renderiza la composición "Auto" con el guion, la voz y los tiempos como props.
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import type { PropsVideo } from "../src/auto/tipos";

export async function renderizar(props: PropsVideo, salida: string) {
  const raiz = process.cwd();
  const serveUrl = await bundle({ entryPoint: path.join(raiz, "src", "index.ts"), publicDir: path.join(raiz, "public") });
  // En Windows la GPU va por ANGLE; en servidores Linux sin GPU, por software (SwiftShader)
  const chromiumOptions = { gl: process.platform === "linux" ? ("swangle" as const) : ("angle" as const) };
  const composition = await selectComposition({ serveUrl, id: "Auto", inputProps: props, chromiumOptions });
  let ultimo = -10;
  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation: salida,
    inputProps: props,
    chromiumOptions,
    imageFormat: "jpeg",
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= ultimo + 10) {
        ultimo = pct;
        console.log(`   render ${pct}%`);
      }
    },
  });
}

// Imagen de portada del video (JPG de menos de 2 MB, que es el máximo de YouTube)
export async function renderizarPortada(props: PropsVideo, salida: string) {
  const raiz = process.cwd();
  const serveUrl = await bundle({ entryPoint: path.join(raiz, "src", "index.ts"), publicDir: path.join(raiz, "public") });
  const composition = await selectComposition({ serveUrl, id: "Portada", inputProps: props });
  await renderStill({ composition, serveUrl, output: salida, inputProps: props, imageFormat: "jpeg", jpegQuality: 88 });
}
