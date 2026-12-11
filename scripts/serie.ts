// Mantiene al día los guiones de una serie (mitos, dinero...): si faltan guiones para hoy y los próximos días,
// una IA escribe los que faltan y los guarda en <carpeta>/guiones.json. Así la serie nunca se queda sin contenido.
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { pedirJSON } from "./ia";
import { ACCIONES, ENTORNOS, PERSONAJES, TIPOS } from "../src/auto/tipos";

const EscenaSchema = z.object({
  tipo: z.enum(TIPOS),
  voz: z.string(),
  rotulo: z.string(),
  entorno: z.enum(ENTORNOS),
  personaje: z.enum(PERSONAJES),
  accion: z.enum(ACCIONES),
  items: z.array(z.string()),
  comparacion: z.null(),
  cifra: z.object({ valor: z.number(), unidad: z.string() }).nullable(),
  emoji: z.string().nullable(),
});
const GuionSchema = z.object({
  tema: z.string(),
  titulo: z.string(),
  descripcion: z.string(),
  hashtags: z.array(z.string()),
  escenas: z.array(EscenaSchema),
});
type GuionNuevo = z.infer<typeof GuionSchema>;
type Programado = GuionNuevo & { fecha: string; hora: string};

export type Serie = {
  carpeta: string; // p. ej. "mitos"
  nombre: string; // p. ej. "Mito" (para los números de la serie)
  horas: string[]; // horas de Colombia en que sale cada video
  sistema: string; // instrucciones fijas para la IA
  pedido: (cuantos: number, primerNumero: number) => string; // qué pedir en cada tanda
  etiquetaNumero: string; // texto que debe llevar el título junto al número, p. ej. "Mito #"
};

const sumarDias = (fecha: string, d: number) => new Date(new Date(`${fecha}T12:00:00Z`).getTime() + d * 86400000).toISOString().slice(0, 10);
const hoyColombia = () => new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);

function validar(g: GuionNuevo, n: number, s: Serie) {
  const e = g.escenas;
  if (e.length < 4 || e.length > 6) throw new Error(`tiene ${e.length} escenas (deben ser 4 a 6)`);
  if (e[0].tipo !== "gancho") throw new Error("la 1ª escena no es gancho");
  if (e[e.length - 1].tipo !== "cierre") throw new Error("la última no es cierre");
  if (e[0].rotulo.length > 26) throw new Error("el rótulo del gancho es muy largo");
  if (!g.titulo.includes(`${s.etiquetaNumero}${n}`)) throw new Error(`el título debe llevar "${s.etiquetaNumero}${n}"`);
  if (!/Fuente:/i.test(g.descripcion)) throw new Error('la descripción debe incluir "Fuente: ..."');
  for (const x of e) {
    if (x.personaje !== "emoji" || !x.emoji) throw new Error('todas las escenas usan personaje "emoji" con un emoji');
    if (x.tipo === "dato" && !x.cifra) throw new Error("una escena de dato no tiene cifra");
  }
  const palabras = e.map((x) => x.voz).join(" ").split(/\s+/).filter(Boolean).length;
  if (palabras < 40 || palabras > 130) throw new Error(`tiene ${palabras} palabras (deben ser 40 a 130)`);
}

async function escribir(s: Serie, existentes: Programado[], cuantos: number): Promise<GuionNuevo[]> {
  const primero = existentes.length + 1;
  const evitar = existentes.length ? `\n\nTemas ya publicados (no repitas ni hagas algo casi igual):\n- ${existentes.map((g) => g.tema).join("\n- ")}` : "";
  const Lote = z.object({ guiones: z.array(GuionSchema) });
  let ultimo = "";
  for (let intento = 1; intento <= 3; intento++) {
    const extra = ultimo ? `\n\nOJO: el intento anterior falló porque ${ultimo}. Corrígelo.` : "";
    const lote = await pedirJSON(Lote, s.sistema, s.pedido(cuantos, primero) + evitar + extra, { esfuerzo: "high", maxTokens: 16000 });
    const buenos: GuionNuevo[] = [];
    for (const g of lote.guiones) {
      try {
        validar(g, primero + buenos.length, s);
        buenos.push(g);
      } catch (e) {
        ultimo = (e as Error).message;
        console.log(`   (guion descartado: ${ultimo})`);
      }
    }
    if (buenos.length) return buenos.slice(0, cuantos);
  }
  throw new Error(`No salieron guiones válidos: ${ultimo}`);
}

/** Si hoy o los próximos `adelanto` días no tienen todos sus videos, escribe los guiones que faltan. */
export async function asegurarGuiones(s: Serie, adelanto = 2): Promise<void> {
  const archivo = path.join(s.carpeta, "guiones.json");
  const guiones: Programado[] = existsSync(archivo) ? JSON.parse(await readFile(archivo, "utf8")) : [];
  const hoy = hoyColombia();
  for (let d = 0; d <= adelanto; d++) {
    const fecha = sumarDias(hoy, d);
    const usadas = new Set(guiones.filter((g) => g.fecha === fecha).map((g) => g.hora));
    const libres = s.horas.filter((h) => !usadas.has(h));
    if (!libres.length) continue;
    console.log(`Escribiendo ${libres.length} guion(es) de ${s.nombre} para ${fecha}…`);
    const nuevos = await escribir(s, guiones, libres.length);
    nuevos.forEach((g, i) => guiones.push({ ...g, fecha, hora: libres[i] }));
    guiones.sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));
    await writeFile(archivo, JSON.stringify(guiones, null, 2));
  }
}
