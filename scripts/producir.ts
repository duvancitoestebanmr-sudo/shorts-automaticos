// Produce un video completo: guion (Claude) → voz (ElevenLabs) → video 3D (Remotion) → YouTube (privado).
//
// Uso:
//   npm run producir                         guion nuevo, render y subida como privado
//   npm run producir -- --sin-subir          igual, pero sin subir a YouTube
//   npm run producir -- --sin-programar      lo sube privado, sin hora de publicación
//   npm run producir -- --tema "los gatos y el agua"
//   npm run producir -- --ia                 fuerza el estilo de imágenes con IA
//   npm run producir -- --solo-guion         solo escribe el guion (para revisarlo)
//   npm run producir -- --guion ruta/guion.json   usa un guion ya escrito o editado a mano
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { escribirGuion } from "./guion";
import { generarVoz } from "./voz";
import { renderizar, renderizarPortada } from "./render";
import { generarImagenes } from "./imagenes";
import { ponerPortada, subirVideo } from "./youtube";
import { facebookConfigurado, subirReel } from "./facebook";
import { programarTikTok, tiktokConfigurado } from "./tiktok";
import { enHoraLocal, siguienteHorario, type ConfigPublicacion } from "./horario";
import type { Guion, PropsVideo } from "../src/auto/tipos";
import { aparienciaDelVideo } from "../src/auto/apariencia-dia";

type Registro = { fecha: string; tema: string; titulo: string; carpeta: string; youtubeId: string | null; facebookId?: string | null; tiktokId?: string | null; publicarEn?: string | null };
type TemaParrilla = { tema: string; gancho?: string; area?: string; fecha?: string };
type Config = { voiceId: string; modeloVoz: string; vozRespaldo?: { voz?: string; velocidad?: string }; vozGemini?: { voz: string; modelo?: string; indicacion?: string }; estilo?: "2d" | "3d" | "garabato" | "ia"; estilos?: ("2d" | "3d" | "garabato" | "ia")[]; publicacion?: ConfigPublicacion & { programar: boolean } };

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const valor = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] ?? null : null;
};

const leerJson = async <T,>(archivo: string, porDefecto: T): Promise<T> =>
  existsSync(archivo) ? (JSON.parse(await readFile(archivo, "utf8")) as T) : porDefecto;

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

async function main() {
  const config = await leerJson<Config>("produccion/config.json", { voiceId: "MFczlrjgpEos5t8Rwlto", modeloVoz: "eleven_v3" });
  const historial = await leerJson<Registro[]>("produccion/historial.json", []);
  // Cada tema puede ser un texto o { tema, gancho, area, fecha } (la parrilla del mes)
  const pendientes = await leerJson<(string | TemaParrilla)[]>("produccion/temas.json", []);
  const siguiente = pendientes[0];
  const temaLista = typeof siguiente === "string" ? siguiente : siguiente?.tema ?? null;
  const ganchoLista = typeof siguiente === "object" ? siguiente.gancho ?? null : null;

  // 1. Tema: el que se pida, el siguiente de la lista, o uno nuevo elegido por Claude
  const guionExistente = valor("--guion"); // reutiliza un guion ya escrito (o editado a mano)
  const temaManual = valor("--tema");
  const temaPedido = guionExistente ? null : temaManual ?? temaLista;
  const gancho = temaManual ? null : ganchoLista;
  console.log(`1/4 Guion${guionExistente ? ` (desde ${guionExistente})` : temaPedido ? `: ${temaPedido}` : " (tema nuevo)"}`);
  const guion: Guion = guionExistente
    ? JSON.parse(await readFile(guionExistente, "utf8"))
    : await escribirGuion(temaPedido, historial.slice(-60).map((h) => h.tema), gancho);
  console.log(`   "${guion.titulo}" — ${guion.escenas.length} escenas`);

  const marca = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const carpeta = path.join("produccion", "videos", `${marca}-${slug(guion.tema)}`);
  await mkdir(carpeta, { recursive: true });
  await writeFile(path.join(carpeta, "guion.json"), JSON.stringify(guion, null, 2));
  if (flag("--solo-guion")) {
    console.log(`Guion guardado en ${carpeta}`);
    return;
  }

  // 2. Voz (se guarda dentro de public/ para que Remotion la empaquete)
  console.log("2/4 Voz");
  await mkdir("public/auto", { recursive: true });
  const audioRel = `auto/voz-${marca}.mp3`;
  const { motor, ...voz } = await generarVoz(guion, path.join("public", audioRel), {
    voiceId: config.voiceId,
    modelo: config.modeloVoz,
    respaldo: config.vozRespaldo,
    gemini: config.vozGemini,
  });
  console.log(`   ${voz.duracion.toFixed(1)} s de video (voz: ${motor})`);

  // 3. Video
  console.log("3/4 Video 3D");
  // Cada video se ve distinto: el estilo de dibujo rota entre "estilos" y los colores, la letra,
  // los subtítulos, las transiciones y la cámara cambian con el número del video.
  const n = historial.length;
  let estilo = flag("--ia") ? "ia" : config.estilos?.length ? config.estilos[n % config.estilos.length] : config.estilo ?? "3d";
  // Estilo "ia": una imagen creada por IA por escena (Gemini, con OpenAI de respaldo). Si ninguna sale, se usa el 3D.
  let imagenes: (string | null)[] | undefined;
  if (estilo === "ia") {
    console.log("   Creando imágenes con IA…");
    imagenes = await generarImagenes(guion, "public/auto", `img-${marca}`);
    if (!imagenes.some(Boolean)) {
      console.log("   No se pudo crear ninguna imagen: este video va en 3D");
      estilo = "3d";
      imagenes = undefined;
    }
  }
  const apariencia = aparienciaDelVideo(n);
  console.log(`   Estilo ${estilo}, paleta ${apariencia.paleta + 1}, letra ${apariencia.fuente + 1}, subtítulos ${apariencia.subtitulos + 1}`);
  const props: PropsVideo = { guion, audio: audioRel, ...voz, estilo: estilo as PropsVideo["estilo"], apariencia, ...(imagenes ? { imagenes } : {}) };
  await writeFile(path.join(carpeta, "props.json"), JSON.stringify(props, null, 2));
  const mp4 = path.join(carpeta, "video.mp4");
  await renderizar(props, mp4);
  await rm(path.join("public", audioRel)); // ya quedó dentro del video
  for (const img of imagenes ?? []) if (img) await rm(path.join("public", img), { force: true });

  // 4. YouTube
  let youtubeId: string | null = null;
  let publicarEn: Date | null = null;
  let facebookId: string | null = null;
  let errorFacebook: string | null = null;
  let tiktokId: string | null = null;
  let errorTikTok: string | null = null;
  if (flag("--sin-subir")) {
    console.log("4/4 Subida omitida (--sin-subir)");
  } else {
    const pub = config.publicacion;
    if (pub?.programar && !flag("--sin-programar")) {
      const ocupados = historial.map((h) => h.publicarEn).filter((s): s is string => !!s);
      publicarEn = siguienteHorario(pub, ocupados);
      console.log(`4/4 Subiendo a YouTube, programado para ${enHoraLocal(publicarEn, pub.zonaUTC)} (hora local)`);
    } else {
      console.log("4/4 Subiendo a YouTube como privado");
    }
    youtubeId = await subirVideo(mp4, guion, publicarEn ?? undefined);
    // Portada llamativa. Si falla, el video ya quedó subido y solo se avisa.
    try {
      const portada = path.join(carpeta, "portada.jpg");
      await renderizarPortada(props, portada);
      await ponerPortada(youtubeId, portada);
      console.log("   Portada puesta");
    } catch (e) {
      console.error(`   AVISO portada: ${e instanceof Error ? e.message : String(e)}`);
    }
    console.log(`   Revísalo antes de esa hora: https://studio.youtube.com/video/${youtubeId}/edit`);

    // Facebook: mismo video y misma hora. Si falla, YouTube ya quedó listo y solo se avisa.
    if (facebookConfigurado() && !flag("--sin-facebook")) {
      try {
        facebookId = await subirReel(mp4, guion, publicarEn ?? undefined);
        console.log(`   Facebook: Reel ${publicarEn ? "programado" : "guardado como borrador"} (id ${facebookId})`);
      } catch (e) {
        errorFacebook = e instanceof Error ? e.message : String(e);
        console.error(`   AVISO Facebook: ${errorFacebook}`);
      }
    }

    // TikTok (por Buffer): solo con hora programada. Si falla, lo demás ya quedó listo.
    if (tiktokConfigurado() && publicarEn && !flag("--sin-tiktok")) {
      try {
        tiktokId = await programarTikTok(mp4, guion, publicarEn);
        console.log(`   TikTok: programado (id ${tiktokId})`);
      } catch (e) {
        errorTikTok = e instanceof Error ? e.message : String(e);
        console.error(`   AVISO TikTok: ${errorTikTok}`);
      }
    }
  }

  historial.push({
    fecha: new Date().toISOString(),
    tema: guion.tema,
    titulo: guion.titulo,
    carpeta,
    youtubeId,
    facebookId,
    tiktokId,
    publicarEn: publicarEn?.toISOString() ?? null,
  });
  await writeFile("produccion/historial.json", JSON.stringify(historial, null, 2));
  if (!guionExistente && !temaManual && temaLista && temaPedido === temaLista) {
    await writeFile("produccion/temas.json", JSON.stringify(pendientes.slice(1), null, 2));
  }
  console.log(`Video: ${mp4}`);
  // Termina con error para que GitHub lo marque en rojo y te llegue el aviso
  if (errorFacebook || errorTikTok) process.exit(2);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
