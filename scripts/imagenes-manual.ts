// Flujo con imágenes hechas por ti (en ChatGPT o Gemini premium).
//
//   npm run imagenes-manual -- produccion/videos/<carpeta>
//       escribe los prompts de cada escena y crea la carpeta donde guardar las imágenes
//   npm run video-manual -- produccion/videos/<carpeta> [carpeta-de-imagenes]
//       arma el video con tus imágenes (1.png, 2.png...), la voz y las animaciones
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { promptDeEscena } from "./imagenes";
import { generarVoz } from "./voz";
import { renderizar } from "./render";
import { aparienciaDelVideo } from "../src/auto/apariencia-dia";
import type { Guion, PropsVideo } from "../src/auto/tipos";

const modo = process.argv[2];
const carpeta = process.argv[3];
const EXT = ["png", "jpg", "jpeg", "webp"];

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

const escritorio = () => {
  const es = path.join(os.homedir(), "Escritorio");
  return existsSync(es) ? es : path.join(os.homedir(), "Desktop");
};

async function prompts(carpetaVideo: string) {
  const guion = JSON.parse(await readFile(path.join(carpetaVideo, "guion.json"), "utf8")) as Guion;
  const dirImgs = path.join(escritorio(), `IMAGENES - ${slug(guion.tema)}`);
  await mkdir(dirImgs, { recursive: true });
  const lineas = [
    `IMÁGENES PARA: ${guion.titulo}`,
    "",
    "CÓMO USARLO",
    "1. Abre ChatGPT (o Gemini) y empieza un chat nuevo.",
    "2. Pega el prompt de la ESCENA 1 y espera la imagen. Pide que sea vertical 9:16 si te sale cuadrada.",
    "3. Guarda la imagen con el nombre 1.png dentro de la carpeta:",
    `   ${dirImgs}`,
    "4. Sigue con las demás escenas en el MISMO chat para que el estilo se parezca. Guárdalas como 2.png, 3.png...",
    "5. Cuando termines, avísame con \"ya están las imágenes\".",
    "",
    "Si una escena no te gusta, dile al chat \"hazla de nuevo\" antes de guardarla.",
    "=".repeat(60),
  ];
  guion.escenas.forEach((e, i) => {
    lineas.push("", `ESCENA ${i + 1} (${e.tipo}) → guardar como ${i + 1}.png`);
    lineas.push(e.tipo === "comparacion" ? "Esta escena es un gráfico y se dibuja sola: NO necesita imagen." : promptDeEscena(guion, e, i));
    lineas.push("-".repeat(60));
  });
  const txt = path.join(escritorio(), `PROMPTS DE IMAGENES - ${slug(guion.tema)}.txt`);
  await writeFile(txt, "﻿" + lineas.join("\r\n"), "utf8");
  console.log(`Prompts: ${txt}`);
  console.log(`Guarda las imágenes en: ${dirImgs}`);
}

async function video(carpetaVideo: string, dirImgs: string) {
  const guion = JSON.parse(await readFile(path.join(carpetaVideo, "guion.json"), "utf8")) as Guion;
  const config = JSON.parse(await readFile("produccion/config.json", "utf8")) as { voiceId: string; modeloVoz: string; vozRespaldo?: { voz?: string; velocidad?: string } };
  const historial = existsSync("produccion/historial.json") ? (JSON.parse(await readFile("produccion/historial.json", "utf8")) as unknown[]) : [];
  const archivos = await readdir(dirImgs);
  const marca = Date.now().toString(36);
  await mkdir("public/auto", { recursive: true });
  const imagenes: (string | null)[] = [];
  const copiadas: string[] = [];
  for (let i = 0; i < guion.escenas.length; i++) {
    const hallado = EXT.map((x) => `${i + 1}.${x}`).find((n) => archivos.some((a) => a.toLowerCase() === n));
    if (!hallado) {
      imagenes.push(null);
      continue;
    }
    const real = archivos.find((a) => a.toLowerCase() === hallado)!;
    const rel = `auto/manual-${marca}-${i}${path.extname(real).toLowerCase()}`;
    await copyFile(path.join(dirImgs, real), path.join("public", rel));
    copiadas.push(rel);
    imagenes.push(rel);
  }
  const faltan = imagenes.map((x, i) => (x || guion.escenas[i].tipo === "comparacion" ? null : i + 1)).filter(Boolean);
  console.log(`Imágenes encontradas: ${copiadas.length}/${guion.escenas.length}${faltan.length ? ` (faltan las escenas ${faltan.join(", ")}: irán en 3D)` : ""}`);
  if (!copiadas.length) throw new Error(`No encontré 1.png, 2.png... en ${dirImgs}`);

  console.log("Voz…");
  const audioRel = `auto/voz-manual-${marca}.mp3`;
  const { motor, ...voz } = await generarVoz(guion, path.join("public", audioRel), { voiceId: config.voiceId, modelo: config.modeloVoz, respaldo: config.vozRespaldo });
  console.log(`   ${voz.duracion.toFixed(1)} s (voz: ${motor})`);
  const props: PropsVideo = { guion, audio: audioRel, ...voz, estilo: "ia", apariencia: aparienciaDelVideo(historial.length), imagenes };
  await writeFile(path.join(carpetaVideo, "props.json"), JSON.stringify(props, null, 2));
  const mp4 = path.join(carpetaVideo, "video.mp4");
  await renderizar(props, mp4);
  await rm(path.join("public", audioRel), { force: true });
  for (const c of copiadas) await rm(path.join("public", c), { force: true });
  console.log(`Listo: ${path.resolve(mp4)}`);
}

async function main() {
  if (!carpeta) throw new Error("Indica la carpeta del video (produccion/videos/...).");
  if (modo === "prompts") await prompts(carpeta);
  else if (modo === "video") {
    const guion = JSON.parse(await readFile(path.join(carpeta, "guion.json"), "utf8")) as Guion;
    await video(carpeta, process.argv[4] ?? path.join(escritorio(), `IMAGENES - ${slug(guion.tema)}`));
  } else throw new Error('Modo desconocido: usa "prompts" o "video".');
}
main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
