// Dinero para principiantes (sofichar09): toma los guiones ya revisados de dinero/guiones.json que tocan HOY
// (hora de Colombia), los crea y los deja programados en TikTok (cuenta TIKTOK_CUENTA) por Buffer.
//   --probar N   crea solo el guion número N (desde 0), sin programar
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { generarVoz } from "./voz";
import { renderizar } from "./render";
import { programarTikTok } from "./tiktok";
import { asegurarGuiones } from "./serie";
import { DINERO } from "./series";
import type { Guion, PropsVideo } from "../src/auto/tipos";
import { aparienciaDelVideo } from "../src/auto/apariencia-dia";

type Programado = Guion & { fecha: string; hora: string };
type Registro = { fecha: string; hora: string; tema: string; tiktokId: string };

const leer = async <T,>(f: string, d: T): Promise<T> => (existsSync(f) ? (JSON.parse(await readFile(f, "utf8")) as T) : d);
const cuando = (g: Programado) => new Date(`${g.fecha}T${g.hora}:00-05:00`);

async function main() {
  if (process.env.TIKTOK_CUENTA !== "sofichar") throw new Error('Falta TIKTOK_CUENTA="sofichar": no se publica en otra cuenta.');
  const config = JSON.parse(await readFile("produccion/config.json", "utf8"));
  if (!process.argv.includes("--probar")) await asegurarGuiones(DINERO);
  const guiones = await leer<Programado[]>("dinero/guiones.json", []);
  const historial = await leer<Registro[]>("dinero/historial.json", []);
  const probar = process.argv.indexOf("--probar");
  const hoy = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
  const hechos = new Set(historial.map((h) => `${h.fecha} ${h.hora}`));
  const pendientes =
    probar >= 0
      ? [guiones[Number(process.argv[probar + 1] ?? 0)]]
      : guiones.filter((g) => g.fecha === hoy && !hechos.has(`${g.fecha} ${g.hora}`) && cuando(g).getTime() > Date.now() + 15 * 60_000);
  console.log(`${pendientes.length} video(s) por crear (${hoy})`);
  if (guiones.at(-1) && guiones.at(-1)!.fecha <= hoy) console.log("::warning::Se acaban los guiones de dinero: hay que escribir la próxima semana.");

  let fallos = 0;
  for (const g of pendientes) {
    try {
      const { fecha, hora, ...guion } = g;
      const marca = `${fecha}-${hora.replace(":", "")}`;
      const carpeta = path.join("dinero", "videos", marca);
      await mkdir(carpeta, { recursive: true });
      await mkdir("public/auto", { recursive: true });
      const audioRel = `auto/dinero-${marca}.mp3`;
      const { motor, ...voz } = await generarVoz(guion, path.join("public", audioRel), {
        voiceId: config.voiceId,
        modelo: config.modeloVoz,
        respaldo: config.vozRespaldo,
        gemini: config.vozGemini,
      });
      console.log(`${marca} "${g.tema}": ${voz.duracion.toFixed(1)} s (voz: ${motor})`);
      const props: PropsVideo = { guion, audio: audioRel, ...voz, estilo: "garabato", apariencia: aparienciaDelVideo(guiones.indexOf(g)) };
      const mp4 = path.join(carpeta, "video.mp4");
      await renderizar(props, mp4);
      await rm(path.join("public", audioRel));
      if (probar >= 0) {
        console.log(`Video: ${mp4}`);
        continue;
      }
      const tiktokId = await programarTikTok(mp4, guion, cuando(g));
      historial.push({ fecha, hora, tema: g.tema, tiktokId });
      await writeFile("dinero/historial.json", JSON.stringify(historial, null, 2));
      console.log(`   TikTok: programado para ${fecha} ${hora} (id ${tiktokId})`);
    } catch (e) {
      fallos++;
      console.error(`::error::${g.tema}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (fallos) process.exit(2);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
