// Escribe el guion de un video con Claude (salida estructurada validada con zod).
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { ACCIONES, ENTORNOS, PERSONAJES, TIPOS, type Guion } from "../src/auto/tipos";

const EscenaSchema = z.object({
  tipo: z.enum(TIPOS),
  voz: z.string(),
  rotulo: z.string(),
  entorno: z.enum(ENTORNOS),
  personaje: z.enum(PERSONAJES),
  accion: z.enum(ACCIONES),
  items: z.array(z.string()),
  comparacion: z
    .object({
      etiquetaA: z.string(),
      valorA: z.number(),
      etiquetaB: z.string(),
      valorB: z.number(),
      unidad: z.string(),
    })
    .nullable(),
});

const GuionSchema = z.object({
  tema: z.string(),
  titulo: z.string(),
  descripcion: z.string(),
  hashtags: z.array(z.string()),
  escenas: z.array(EscenaSchema),
});

const SISTEMA = `Eres el guionista del canal de YouTube Shorts "Esteban Char": curiosidades en 3D low-poly, en español latinoamericano neutro, narradas por un locutor joven y cercano. La audiencia principal son mujeres de 25 a 34 años de México, Colombia y Perú.

Tu trabajo es escribir UN guion corto (30 a 40 segundos de voz, entre 90 y 120 palabras en total) que conecte con la gente.

Lo que ya sabemos que funciona en este canal:
- Los primeros 2 segundos deciden todo: 7 de cada 10 personas saltaban un video que empezaba con "¿Qué pasaría si...?". Abre con una afirmación emocional o sorprendente sobre la vida cotidiana del espectador (su mascota, su casa, su cuerpo, su familia), nunca con una pregunta genérica.
- Lo que más conecta es lo emocional y cotidiano; el dato curioso es la explicación de algo que la gente ya vivió.
- Termina con una pregunta directa que invite a comentar ("¿Tu perro hace esto?").

Reglas del contenido:
- Solo datos ampliamente aceptados por la divulgación científica. Si una cifra es aproximada, dilo ("unos", "hasta", "cerca de"). Nada de salud, medicina, política, religión ni consejos peligrosos. Nada que imite a una marca o persona real.
- Escribe para el oído: frases cortas, ritmo ágil, sin listas leídas como listas.

Estructura (4 a 7 escenas), y cada escena dura lo que tarde en leerse su campo "voz":
- 1ª escena: tipo "gancho" (la afirmación emocional).
- En medio: "escena", "lista" (con 2 a 4 items, cada uno con un emoji delante, máximo 22 caracteres) o "comparacion" (dos cantidades numéricas comparables: valorA la menor, valorB la mayor; etiquetas cortas con emoji, unidad en minúsculas).
- Última escena: tipo "cierre" con la pregunta final.

Campos de cada escena:
- voz: el texto que se narra. Puedes usar como mucho 3 etiquetas de tono en todo el guion, entre corchetes y en inglés, al inicio de una frase: [curious], [impressed], [warmly], [playful], [whispers]. No uses ninguna otra etiqueta.
- rotulo: texto grande en pantalla, en MAYÚSCULAS, máximo 28 caracteres; puede terminar con un emoji. En "comparacion" déjalo vacío.
- entorno, personaje y accion: elige los que mejor ilustren la escena con lo disponible. En "cierre", personaje es la mascota que acompaña a la persona ("perro" o "gato"), o "ninguno".
- items: vacío salvo en "lista". comparacion: null salvo en "comparacion".

Metadatos:
- titulo: máximo 70 caracteres, con el gancho y un emoji, sin hashtags.
- descripcion: 2 o 3 frases que amplían el dato, sin enlaces.
- hashtags: 3 a 5, específicos del tema (#curiosidades #perros #datoscuriosos...), nunca #viral, #parati ni #fyp.`;

export async function escribirGuion(tema: string | null, temasRecientes: string[]): Promise<Guion> {
  const client = new Anthropic();
  const pedido = tema
    ? `Escribe el guion sobre este tema: ${tema}`
    : `Elige tú un tema nuevo de curiosidades cotidianas y escribe el guion. Varía las áreas: el cuerpo humano, el sueño, la mente, la comida y la cocina, la casa, la calle y la ciudad, el clima, el cielo y el espacio, y de vez en cuando las mascotas (no más de 1 de cada 4 videos). Mira los temas ya publicados y elige un área distinta a la de los últimos.`;
  const evitar = temasRecientes.length
    ? `\n\nTemas ya publicados (no los repitas ni hagas uno casi igual):\n- ${temasRecientes.join("\n- ")}`
    : "";

  const respuesta = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "high", format: betaZodOutputFormat(GuionSchema) },
    system: SISTEMA,
    messages: [{ role: "user", content: pedido + evitar }],
  });

  if (respuesta.stop_reason === "refusal") {
    throw new Error(`Claude rechazó el pedido: ${respuesta.stop_details?.explanation ?? "sin detalle"}`);
  }
  if (respuesta.stop_reason === "max_tokens") {
    throw new Error("El guion se cortó por longitud (max_tokens).");
  }
  const guion = respuesta.parsed_output;
  if (!guion) throw new Error("Claude no devolvió un guion válido.");
  validar(guion);
  return guion;
}

// Comprobaciones que el esquema no puede expresar
function validar(g: Guion) {
  const n = g.escenas.length;
  if (n < 4 || n > 7) throw new Error(`El guion tiene ${n} escenas (se esperan 4 a 7).`);
  if (g.escenas[0].tipo !== "gancho") throw new Error("La primera escena no es un gancho.");
  if (g.escenas[n - 1].tipo !== "cierre") throw new Error("La última escena no es un cierre.");
  for (const e of g.escenas) {
    if (e.tipo === "comparacion" && !e.comparacion) throw new Error("Escena de comparación sin datos.");
    if (e.tipo === "lista" && e.items.length < 2) throw new Error("Escena de lista sin items.");
  }
  const palabras = g.escenas.map((e) => e.voz.replace(/\[[^\]]*\]/g, "")).join(" ").split(/\s+/).filter(Boolean).length;
  if (palabras < 60 || palabras > 150) throw new Error(`El guion tiene ${palabras} palabras (se esperan 90 a 120).`);
}
