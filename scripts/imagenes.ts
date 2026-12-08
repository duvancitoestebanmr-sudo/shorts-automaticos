// Genera una imagen vertical (9:16) por escena con IA.
// Primero Gemini (GEMINI_API_KEY); si falla o se queda sin cupo, OpenAI (OPENAI_API_KEY).
// Si una escena no consigue imagen devuelve null y el video usa el dibujo 3D para esa escena.
import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { EscenaGuion, Guion } from "../src/auto/tipos";

const MODELOS_GEMINI = (process.env.GEMINI_MODELOS_IMAGEN ?? "gemini-2.5-flash-image,gemini-3-pro-image-preview").split(",");
const MODELO_OPENAI = process.env.OPENAI_MODELO_IMAGEN ?? "gpt-image-1";
const CALIDAD_OPENAI = process.env.OPENAI_CALIDAD_IMAGEN ?? "low"; // low ≈ 2 centavos, medium ≈ 6, high ≈ 25
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ESTILO =
  "Vertical 9:16 cinematic illustration for a viral educational short video. Vibrant saturated colors, dramatic warm-and-cool lighting, rich depth of field, polished 3D-animation look, " +
  "a single clear focal subject in the middle of the frame, soft empty space in the top fifth and bottom third. " +
  "Absolutely no text, no letters, no numbers, no captions, no logos, no watermark.";

const ENTORNOS: Record<string, string> = {
  parque: "a sunny park with trees and grass",
  calle: "a lively city street",
  casa: "a cozy home interior",
  cocina: "a bright kitchen",
  espacio: "outer space with planets and stars",
  noche: "a starry night sky",
  cerebro: "an abstract glowing human brain with neural lights",
  cielo: "a dramatic sky with clouds",
  navidad: "a warm Christmas living room with a tree and golden lights",
  oceano: "an underwater ocean scene with light rays",
};

export const promptDeEscena = (guion: Guion, escena: EscenaGuion, i: number): string => {
  const voz = escena.voz.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
  const lugar = ENTORNOS[escena.entorno] ?? "";
  const sujeto = escena.emoji ? `Main subject inspired by the emoji ${escena.emoji}. ` : "";
  const dato = escena.cifra ? `It illustrates a big number (${escena.cifra.valor} ${escena.cifra.unidad}), but show it visually, never as text. ` : "";
  return (
    `${ESTILO}\nTopic of the whole video: ${guion.tema}.\nThis is scene ${i + 1} of ${guion.escenas.length}. ` +
    `The narrator says (in Spanish): "${voz}". ${sujeto}${dato}Setting: ${lugar}. Illustrate exactly this idea as one striking image.`
  );
};

type Imagen = { bytes: Buffer; ext: string };

async function conGemini(prompt: string): Promise<Imagen> {
  const clave = process.env.GEMINI_API_KEY;
  if (!clave) throw new Error("falta GEMINI_API_KEY");
  const errores: string[] = [];
  for (const modelo of MODELOS_GEMINI) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": clave },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "9:16" } },
        }),
      });
      const d = (await r.json().catch(() => ({}))) as {
        error?: { message?: string };
        candidates?: { content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
      };
      if (!r.ok) {
        errores.push(`${modelo} ${r.status}: ${(d.error?.message ?? "").slice(0, 120)}`);
        continue;
      }
      const parte = d.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!parte?.inlineData?.data) {
        errores.push(`${modelo}: sin imagen en la respuesta`);
        continue;
      }
      const ext = parte.inlineData.mimeType?.includes("jpeg") ? "jpg" : "png";
      return { bytes: Buffer.from(parte.inlineData.data, "base64"), ext };
    } catch (e) {
      errores.push(`${modelo}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  throw new Error(`Gemini: ${errores.join(" | ")}`);
}

async function conOpenAI(prompt: string): Promise<Imagen> {
  const clave = process.env.OPENAI_API_KEY;
  if (!clave) throw new Error("falta OPENAI_API_KEY");
  const r = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}` },
    body: JSON.stringify({ model: MODELO_OPENAI, prompt, size: "1024x1536", quality: CALIDAD_OPENAI, n: 1 }),
  });
  const d = (await r.json().catch(() => ({}))) as { error?: { message?: string }; data?: { b64_json?: string }[] };
  if (!r.ok || !d.data?.[0]?.b64_json) throw new Error(`OpenAI ${r.status}: ${(d.error?.message ?? "sin imagen").slice(0, 150)}`);
  return { bytes: Buffer.from(d.data[0].b64_json, "base64"), ext: "png" };
}

async function unaImagen(prompt: string): Promise<{ img: Imagen; motor: string }> {
  const fallos: string[] = [];
  for (const [motor, f] of [["Gemini", conGemini], ["OpenAI", conOpenAI]] as const) {
    if (motor === "Gemini" && !process.env.GEMINI_API_KEY) continue;
    if (motor === "OpenAI" && !process.env.OPENAI_API_KEY) continue;
    for (let intento = 1; intento <= 2; intento++) {
      try {
        return { img: await f(prompt), motor };
      } catch (e) {
        fallos.push(`${motor}: ${e instanceof Error ? e.message : String(e)}`);
        await espera(1500 * intento);
      }
    }
  }
  throw new Error(fallos.slice(-2).join(" || ") || "no hay ninguna clave de imágenes (GEMINI_API_KEY u OPENAI_API_KEY)");
}

/** Devuelve, por escena, la ruta relativa a public/ de su imagen, o null si no se pudo crear. */
export async function generarImagenes(guion: Guion, carpetaPublic: string, prefijo: string): Promise<(string | null)[]> {
  const salida: (string | null)[] = guion.escenas.map(() => null);
  let siguiente = 0;
  const trabajador = async () => {
    while (siguiente < guion.escenas.length) {
      const i = siguiente++;
      const escena = guion.escenas[i];
      // la comparación 3D con discos es un gráfico: se queda como está
      if (escena.tipo === "comparacion") continue;
      try {
        const { img, motor } = await unaImagen(promptDeEscena(guion, escena, i));
        const nombre = `${prefijo}-${i}.${img.ext}`;
        await writeFile(path.join(carpetaPublic, nombre), img.bytes);
        salida[i] = `auto/${nombre}`;
        console.log(`   imagen ${i + 1}/${guion.escenas.length} lista (${motor})`);
      } catch (e) {
        console.error(`   imagen ${i + 1}: ${e instanceof Error ? e.message : String(e)} → usará el dibujo 3D`);
      }
    }
  };
  await Promise.all([trabajador(), trabajador(), trabajador()]);
  return salida;
}
