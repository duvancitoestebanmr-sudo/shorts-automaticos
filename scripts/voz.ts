// Genera la narración con ElevenLabs y calcula el tiempo exacto de cada palabra y escena.
import { writeFile } from "node:fs/promises";
import type { Guion, Palabra } from "../src/auto/tipos";

type Alineacion = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};

export type ResultadoVoz = { palabras: Palabra[]; cortes: number[]; duracion: number };

export async function generarVoz(guion: Guion, archivo: string, opciones: { voiceId: string; modelo: string }): Promise<ResultadoVoz> {
  const clave = process.env.ELEVENLABS_API_KEY;
  if (!clave) throw new Error("Falta ELEVENLABS_API_KEY.");

  // Texto completo y dónde empieza cada escena dentro de él
  const inicios: number[] = [];
  let texto = "";
  for (const e of guion.escenas) {
    if (texto) texto += " ";
    inicios.push(texto.length);
    texto += e.voz.trim();
  }

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${opciones.voiceId}/with-timestamps?output_format=mp3_44100_128`;
  const r = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": clave, "Content-Type": "application/json" },
    body: JSON.stringify({ text: texto, model_id: opciones.modelo }),
  });
  if (!r.ok) throw new Error(`ElevenLabs respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const datos = (await r.json()) as { audio_base64: string; alignment: Alineacion | null };
  await writeFile(archivo, Buffer.from(datos.audio_base64, "base64"));
  if (!datos.alignment) throw new Error("ElevenLabs no devolvió los tiempos de la voz.");

  const al = datos.alignment;
  const chars = al.characters;
  // Si la alineación no coincide letra a letra con el texto, se reparte proporcionalmente
  const exacta = chars.join("") === texto;
  const tiempoDe = (i: number): [number, number] => {
    const j = exacta ? i : Math.min(chars.length - 1, Math.round((i / texto.length) * chars.length));
    return [al.character_start_times_seconds[j], al.character_end_times_seconds[j]];
  };

  // Palabras: se saltan las etiquetas de tono entre corchetes
  const palabras: Palabra[] = [];
  let actual = "";
  let ini = 0;
  let fin = 0;
  let enEtiqueta = false;
  const cerrar = () => {
    if (actual) palabras.push({ texto: actual, inicio: ini, fin });
    actual = "";
  };
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === "[") { enEtiqueta = true; cerrar(); continue; }
    if (c === "]") { enEtiqueta = false; continue; }
    if (enEtiqueta) continue;
    if (/\s/.test(c)) { cerrar(); continue; }
    const [a, b] = tiempoDe(i);
    if (!actual) ini = a;
    actual += c;
    fin = b;
  }
  cerrar();

  // Corte de cada escena: un poco antes de su primera palabra hablada
  const cortes = inicios.map((pos, k) => {
    if (k === 0) return 0;
    let i = pos;
    while (i < texto.length && (/\s/.test(texto[i]) || texto[i] === "[")) {
      if (texto[i] === "[") i = texto.indexOf("]", i) + 1;
      else i++;
    }
    return Math.max(0, tiempoDe(Math.min(i, texto.length - 1))[0] - 0.12);
  });
  for (let k = 1; k < cortes.length; k++) cortes[k] = Math.max(cortes[k], cortes[k - 1] + 0.8);

  const ultimo = palabras.length ? palabras[palabras.length - 1].fin : 3;
  return { palabras, cortes, duracion: ultimo + 1.6 };
}
