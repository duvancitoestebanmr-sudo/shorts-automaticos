// Chistes de monigotes: "Pipe y el Jefe" (Curi Col) y "Nico y la Abuela" (sofichar09), 3 al día por cuenta.
// Mira qué horas de hoy y los próximos 2 días no tienen video, escribe el chiste (Gemini), hace las voces,
// renderiza y lo deja programado en TikTok por Buffer. Lo programado queda en chistes/historial.json.
//   --probar   crea un video de cada serie SIN programar (quedan en chistes/videos/)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { pedirJSON } from "./ia";
import { programarTikTok } from "./tiktok";
import { subirVideo } from "./youtube";

const HORAS = ["09:00", "13:00", "19:00"];
const DIAS = 3; // hoy y 2 más: con 3 al día quedan 9 en cola (Buffer gratis admite 10 por canal)

const SERIES = {
  pipe: {
    cuenta: "curi",
    composicion: undefined as "abuela" | undefined,
    voces: { jefe: ["Jefe", "Orus"], pipe: ["Pipe", "Puck"] },
    hashtags: ["humor", "chistes", "comedia", "oficina"],
    personajes: 'El Jefe ("jefe": hombre mayor, gruñón, tacaño, se indigna fácil) y Pipe ("pipe": empleado joven, descarado e ingenioso). Situaciones de trabajo.',
    actuacion: "Jefe: hombre mayor, gruñón, se indigna fácil. Pipe: muchacho joven, descarado y gracioso; arranca reclamando con fuerza.",
  },
  nico: {
    cuenta: "sofichar",
    composicion: "abuela" as "abuela" | "sigue" | undefined,
    voces: { jefe: ["Abuela", "Gacrux"], pipe: ["Nico", "Fenrir"] },
    hashtags: ["humor", "chistes", "comedia", "familia"],
    personajes: 'La Abuela ("jefe": señora mayor colombiana, tranquila, pícara e irónica, casi siempre gana) y su nieto Nico ("pipe": joven dramático y exagerado). Situaciones de la casa.',
    actuacion: "Abuela: señora mayor colombiana, tranquila, pícara e irónica. Nico: su nieto joven, dramático y exagerado; arranca gritando.",
  },
  sigue: {
    cuenta: "siguefirme",
    composicion: "sigue" as "abuela" | "sigue" | undefined,
    activa: false, // no se programa hasta aprobar el primer lote de prueba
    claude: true, // escribe con Claude: Gemini tiene el cupo agotado
    voces: { jefe: ["Don Beto", "Charon"], pipe: ["Mari", "Kore"] },
    hashtags: ["motivacion", "sigueFirme", "chistes", "humor"],
    personajes: 'Don Beto ("jefe": hombre mayor, con lentes, da frases motivadoras y casi nunca las cumple) y Mari ("pipe": joven con audífonos, quiere cambiar su vida y siempre empieza mañana). Situaciones de metas, pereza y excusas. Sin humor negro.',
    actuacion: "Don Beto: hombre mayor, seguro y solemne, con frases de motivación. Mari: joven, dramática y perezosa; arranca quejándose. Cada chiste tiene 10 a 12 líneas, alternando Mari y Don Beto y empezando por Mari.",
  },
};
type Clave = keyof typeof SERIES;

const ANIMOS = z.enum(["bravo", "cansado", "sorpresa", "serio", "pillo", "triste", "feliz"]);
const Chiste = z.object({
  titulo: z.string(),
  lineas: z.array(
    z.object({
      quien: z.enum(["jefe", "pipe"]),
      texto: z.string(),
      plano: z.enum(["general", "jefe", "pipe"]),
      jefe: ANIMOS,
      pipe: ANIMOS,
      golpe: z.boolean(),
      pausaLarga: z.boolean(),
    }),
  ),
});
type TChiste = z.infer<typeof Chiste>;

// YouTube (Esteban Char) recibe 3 chistes al día, además de las curiosidades:
// el de Pipe de las 9:00, el de Nico de las 13:00 y el de las 19:00 alternando un día cada serie.
function vaAYouTube(serie: Clave, fecha: string, hora: string) {
  if (hora === "09:00") return serie === "pipe";
  if (hora === "13:00") return serie === "nico";
  return serie === (Number(fecha.slice(-2)) % 2 ? "pipe" : "nico");
}
type Registro = { serie: Clave; fecha: string; hora: string; titulo: string; chiste?: string; tiktokId?: string; youtubeId?: string };

const palabras = (t: string) => t.trim().split(/\s+/);

function problema(c: TChiste): string | null {
  const total = c.lineas.reduce((a, l) => a + palabras(l.texto).length, 0);
  if (c.titulo.length > 55) return "el título pasa de 55 letras";
  if (c.lineas.length < 8 || c.lineas.length > 15) return "debe tener entre 8 y 15 líneas";
  if (total < 55 || total > 120) return `tiene ${total} palabras (deben ser 55 a 120)`;
  if (c.lineas.some((l) => palabras(l.texto).length > 16)) return "hay una línea de más de 16 palabras";
  if (c.lineas.some((l) => /\d/.test(l.texto))) return "los números se escriben con letras";
  if (c.lineas[0].quien !== "pipe") return 'la primera línea la dice "pipe"';
  return null;
}

async function escribir(serie: Clave, cuantos: number, anteriores: { titulo: string; chiste?: string; serie: string }[]): Promise<TChiste[]> {
  const s = SERIES[serie];
  const propios = anteriores.filter((a) => a.serie === serie && a.chiste);
  const sistema = `Eres un guionista de comedia en español de Colombia. Escribes sketches de 30 a 40 segundos para TikTok entre dos monigotes.
Personajes: ${s.personajes}
Reglas:
- Chistes originales, aptos para toda la familia. Nada de política, religión, groserías, burlas por el físico, el origen o el género, ni temas sexuales.
- La línea 1 la dice "pipe", es un grito o algo alarmante que obliga a quedarse (gancho), con golpe=true. Máximo 8 palabras, empieza directo por el problema concreto (sin "oye", "mira" ni saludos) y deja una pregunta en el aire que solo se resuelve al final.
- Cada réplica sube la apuesta. El remate va en las últimas 3 líneas, es sorprendente y se entiende a la primera. Antes del remate, pausaLarga=true.
- Frases cortas y habladas. 8 a 15 líneas, 55 a 120 palabras en total, máximo 16 por línea. Números con letras. Sin acotaciones ni emojis en las líneas.
- "titulo": intriga sin contar el remate, máximo 50 letras, termina con un emoji.
- "plano": a quién enfoca la cámara ("jefe", "pipe" o "general" para el momento más fuerte). "jefe" y "pipe" son el ánimo de cada uno en esa línea.

Ejemplos del tono que funciona (no los copies):
${propios.slice(0, 4).map((e) => `* ${e.titulo}: ${e.chiste}`).join("\n")}`;
  const evitar = anteriores.filter((a) => a.serie === serie).map((a) => a.titulo).join("\n- ");
  const buenos: TChiste[] = [];
  let ultimo = "";
  for (let intento = 1; intento <= 3 && buenos.length < cuantos + 2; intento++) {
    const lote = await pedirJSON(
      z.object({ chistes: z.array(Chiste) }),
      sistema,
      `Escribe ${cuantos + 4} sketches nuevos, cada uno sobre una situación distinta. No repitas situaciones ni remates de estos:\n- ${evitar}${ultimo ? `\n\nEl intento anterior falló porque ${ultimo}.` : ""}`,
      { maxTokens: (s as { claude?: boolean }).claude ? 8000 : 24000, ...((s as { claude?: boolean }).claude ? { proveedor: "claude" as const } : {}) },
    );
    for (const c of lote.chistes) {
      const p = problema(c);
      if (p) ultimo = p;
      else buenos.push(c);
    }
  }
  if (!buenos.length) throw new Error(`No salió ningún chiste válido: ${ultimo}`);
  if (buenos.length <= cuantos) return buenos;
  // Segunda pasada: se escogen los que mejor funcionan
  const { mejores } = await pedirJSON(
    z.object({ mejores: z.array(z.number()) }),
    "Eres un editor de comedia exigente. Prefieres remates claros y sorprendentes y descartas lo gastado, confuso u ofensivo.",
    `Devuelve los números de los ${cuantos} sketches más graciosos, del mejor al peor:\n\n${buenos.map((c, i) => `${i}) ${c.titulo}\n${c.lineas.map((l) => `${l.quien}: ${l.texto}`).join("\n")}`).join("\n\n")}`,
    (s as { claude?: boolean }).claude ? { proveedor: "claude" } : {},
  );
  const elegidos = [...new Set(mejores)].map((i) => buenos[i]).filter(Boolean);
  return [...elegidos, ...buenos.filter((c) => !elegidos.includes(c))].slice(0, cuantos);
}

const MODELOS_TTS = ["gemini-2.5-flash-preview-tts", "gemini-3.1-flash-tts-preview", "gemini-2.5-pro-preview-tts", "gemini-3.8-flash-tts"];
const ffmpeg = (...args: string[]) => execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", ...args]);

/** Una sola petición con el diálogo completo, para que las voces actúen como una conversación. */
async function voces(serie: Clave, c: TChiste, dir: string): Promise<string> {
  const s = SERIES[serie];
  const dialogo = c.lineas.map((l) => `${s.voces[l.quien][0]}: ${l.texto}`).join("\n");
  const texto = `Actúen este sketch de comedia en español latino de Colombia. Que suene a conversación real, con mucha expresión y buen ritmo, sin pausas largas. ${s.actuacion}\n\n${dialogo}`;
  const errores: string[] = [];
  for (const modelo of MODELOS_TTS) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      body: JSON.stringify({
        contents: [{ parts: [{ text: texto }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: Object.values(s.voces).map(([speaker, voiceName]) => ({ speaker, voiceConfig: { prebuiltVoiceConfig: { voiceName } } })),
            },
          },
        },
      }),
    });
    const d = (await r.json().catch(() => ({}))) as any;
    const audio = d.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!r.ok || !audio?.data) {
      errores.push(`${modelo} ${r.status}`);
      continue;
    }
    const pcm = path.join(dir, "dialogo.pcm");
    await writeFile(pcm, Buffer.from(audio.data, "base64"));
    const wav = path.join(dir, "dialogo.wav");
    ffmpeg("-f", "s16le", "-ar", audio.mimeType?.match(/rate=(\d+)/)?.[1] ?? "24000", "-ac", "1", "-i", pcm, wav);
    console.log(`   voces: ${modelo}`);
    return wav;
  }
  throw new Error(`Sin voces (${errores.join(", ")})`);
}

/** Voces, tiempos por palabra, render y compresión. Devuelve la ruta del mp4. */
async function crearVideo(serie: Clave, c: TChiste, marca: string): Promise<string> {
  const rel = `auto/chistes/${marca}`;
  const dir = path.join("public", rel);
  await mkdir(dir, { recursive: true });
  const wav = await voces(serie, c, dir);

  const txt = path.join(dir, "texto.txt");
  await writeFile(txt, c.lineas.map((l) => l.texto).join(" "), "utf8");
  const wav16 = path.join(dir, "dialogo16.wav");
  ffmpeg("-i", wav, "-ar", "16000", "-ac", "1", wav16);
  const marcas: { texto: string; inicio: number; fin: number }[] = JSON.parse(
    execFileSync("python", ["scripts/alinear.py", txt, wav16], { encoding: "utf8", maxBuffer: 1e7 }),
  );

  let k = 0;
  const grupos = c.lineas.map((l) => marcas.slice(k, (k += palabras(l.texto).length)));
  const lineas = c.lineas.map((l, i) => {
    const g = grupos[i];
    const ini = Math.max(i ? grupos[i - 1].at(-1)!.fin : 0, g[0].inicio - 0.1);
    const fin = Math.min(grupos[i + 1]?.[0].inicio - 0.02 || Infinity, g.at(-1)!.fin + 0.3);
    const dur = Math.max(0.3, fin - ini);
    const audio = `${rel}/${String(i).padStart(2, "0")}.wav`;
    ffmpeg("-i", wav, "-ss", String(ini), "-t", String(dur), "-af", "afade=t=in:d=0.02", path.join("public", audio));
    return {
      quien: l.quien, texto: l.texto, plano: l.plano, jefe: l.jefe, pipe: l.pipe, golpe: l.golpe,
      pausa: i === c.lineas.length - 1 ? 1 : l.pausaLarga ? 0.6 : 0.08,
      dur, audio, palabras: g.map((m) => ({ t: m.texto, ini: m.inicio - ini, fin: m.fin - ini })),
    };
  });

  const salida = path.join("chistes", "videos");
  await mkdir(salida, { recursive: true });
  const props = path.join(dir, "props.json");
  await writeFile(props, JSON.stringify({ titulo: c.titulo, serie: SERIES[serie].composicion, lineas }), "utf8");
  const crudo = path.join(salida, "_crudo.mp4");
  execFileSync("npx", ["remotion", "render", "chistes/src/index.tsx", "Chiste", crudo, `--props=${props}`, "--gl=swangle", "--log=error"], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  const mp4 = path.join(salida, `${marca}.mp4`);
  ffmpeg("-i", crudo, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-maxrate", "1500k", "-bufsize", "3000k", "-pix_fmt", "yuv420p",
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", mp4);
  await rm(crudo);
  await rm(dir, { recursive: true, force: true });
  return mp4;
}

const leer = async <T,>(f: string, d: T): Promise<T> => (existsSync(f) ? (JSON.parse(await readFile(f, "utf8")) as T) : d);
const cuando = (fecha: string, hora: string) => new Date(`${fecha}T${hora}:00-05:00`);

async function main() {
  const probar = process.argv.includes("--probar");
  const historial = await leer<Registro[]>("chistes/historial.json", []);
  const anteriores = await leer<{ serie: string; titulo: string; chiste: string }[]>("chistes/anteriores.json", []);
  const hoy = Date.now() - 5 * 3600_000; // hora de Colombia
  const fechas = Array.from({ length: DIAS }, (_, d) => new Date(hoy + d * 86400_000).toISOString().slice(0, 10));
  let fallos = 0;

  for (const serie of Object.keys(SERIES) as Clave[]) {
    const s = SERIES[serie];
    if (!probar && !(s as { activa?: boolean }).activa && (s as { activa?: boolean }).activa === false) continue;
    const hechos = new Set(historial.filter((h) => h.serie === serie).map((h) => `${h.fecha} ${h.hora}`));
    const libres = probar
      ? [{ fecha: "prueba", hora: "09:00" }]
      : fechas.flatMap((fecha) => HORAS.map((hora) => ({ fecha, hora })))
          .filter((x) => { const t = cuando(x.fecha, x.hora).getTime() - Date.now(); return !hechos.has(`${x.fecha} ${x.hora}`) && t >= 90 * 60_000 && t <= 180 * 60_000; }); // solo los que salen entre 1,5 y 3 horas después
    console.log(`${serie}: ${libres.length} video(s) por crear`);
    if (!libres.length) continue;

    try {
      const chistes = await escribir(serie, libres.length, [...anteriores, ...historial]);
      for (const [i, c] of chistes.entries()) {
        const { fecha, hora } = libres[i];
        const resumen = c.lineas.map((l) => `${s.voces[l.quien][0]}: ${l.texto}`).join("\n");
        console.log(`\n== ${serie} ${fecha} ${hora}: ${c.titulo}\n${resumen}`);
        try {
          const mp4 = await crearVideo(serie, c, `${serie}-${fecha}-${hora.replace(":", "")}`);
          if (probar) continue;
          const tiktokId = await programarTikTok(mp4, { titulo: c.titulo, descripcion: "", hashtags: s.hashtags }, cuando(fecha, hora), s.cuenta);
          const registro: Registro = { serie, fecha, hora, titulo: c.titulo, chiste: c.lineas.map((l) => l.texto).join(" / "), tiktokId };
          historial.push(registro);
          await writeFile("chistes/historial.json", JSON.stringify(historial, null, 1));
          console.log(`   programado en TikTok (${tiktokId})`);

          if (vaAYouTube(serie, fecha, hora)) {
            const descripcion = `${serie === "pipe" ? "Pipe y el Jefe" : "Nico y la Abuela"} 😂 Un chiste nuevo cada día.`;
            // categoría 23 = Comedia
            registro.youtubeId = await subirVideo(mp4, { titulo: c.titulo, descripcion, hashtags: s.hashtags }, cuando(fecha, hora), "23");
            await writeFile("chistes/historial.json", JSON.stringify(historial, null, 1));
            console.log(`   programado en YouTube (${registro.youtubeId})`);
          }
        } catch (e) {
          fallos++;
          console.log(`::error::${serie} ${fecha} ${hora}: ${(e as Error).message.slice(0, 300)}`);
        }
      }
    } catch (e) {
      fallos++;
      console.log(`::error::${serie}: ${(e as Error).message.slice(0, 500)}`);
    }
  }
  if (fallos) process.exit(2);
}

main();
