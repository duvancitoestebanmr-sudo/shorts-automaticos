// Genera tramites/guiones.json ("Tus derechos, explicados fácil", cuenta sofichar09 de TikTok).
// Cada tema: [tema, emoji, entorno, gancho, [escena1, escena2], dato, fuente, hashtags]
import { writeFileSync } from "node:fs";
const T = [
 ["Derecho de petición", "📝", "casa", "Puedes pedirle una respuesta por escrito a cualquier entidad, y están obligadas a contestarte.", ["Se llama derecho de petición y está en el artículo 23 de la Constitución.", "No necesitas abogado y no cuesta nada."], "Por regla general, la entidad tiene 15 días hábiles para responderte.", "Constitución Política, art. 23; Ley 1755 de 2015", ["#derechos"]],
 ["La tutela", "⚖️", "calle", "Si te violan un derecho fundamental, puedes pedir ayuda a un juez sin abogado.", ["Se llama tutela y la puedes presentar ante cualquier juez del país.", "Sirve, por ejemplo, cuando te niegan un servicio de salud."], "El juez tiene un máximo de 10 días para decidir.", "Constitución Política, art. 86; Decreto 2591 de 1991", ["#derechos", "#tutela"]],
 ["Despido sin justa causa", "💼", "calle", "Si te despiden sin justa causa, tienes derecho a una indemnización.", ["Si tu contrato es a término indefinido, el cálculo depende de cuánto llevabas trabajando.", "Además te deben pagar todo lo que te debieran: prima, cesantías y vacaciones."], "Con un salario de menos de 10 mínimos, son 30 días por el primer año y 20 por cada año adicional.", "Código Sustantivo del Trabajo, art. 64", ["#trabajo", "#derechoslaborales"]],
 ["El arriendo y el IPC", "🏠", "casa", "Tu arrendador no puede subirte el arriendo como quiera.", ["Una vez al año puede ajustarlo, pero no más que el aumento del IPC del año anterior.", "Si te cobra más, no tienes que aceptarlo."], "La regla está en la ley de arrendamiento de vivienda urbana.", "Ley 820 de 2003", ["#arriendo", "#derechos"]],
 ["Retracto en compras por internet", "🛒", "casa", "¿Compraste algo por internet y te arrepentiste? Tienes derecho a devolverlo.", ["Se llama derecho de retracto y aplica a compras a distancia.", "Tienes 5 días hábiles desde que te llega el producto."], "La empresa debe devolverte el dinero. Hay excepciones, como productos hechos a medida.", "Ley 1480 de 2011 (Estatuto del Consumidor), art. 47", ["#consumidor", "#comprasonline"]],
 ["La prima de servicios", "🎁", "casa", "Si trabajas con contrato, a final de año tienes derecho a la prima.", ["Equivale a 30 días de salario por cada año trabajado.", "Se paga en dos partes: la mitad antes del 30 de junio y la otra mitad antes del 20 de diciembre."], "Si trabajaste menos de un año, se paga proporcional al tiempo.", "Código Sustantivo del Trabajo, arts. 306 y 307", ["#prima", "#trabajo"]],
 ["Las cesantías", "💰", "casa", "Tu empleador debe ahorrar un dinero para ti cada año: las cesantías.", ["Equivalen a un mes de salario por cada año trabajado.", "Se consignan en un fondo antes del 14 de febrero."], "Sirven para vivienda, educación o si quedas sin empleo.", "Código Sustantivo del Trabajo, arts. 249 y 253; Ley 50 de 1990", ["#cesantias", "#trabajo"]],
 ["Garantía de lo que compras", "🔧", "casa", "Si lo que compraste sale defectuoso, el vendedor debe responder.", ["La ley te da una garantía mínima, aunque el vendedor diga que no.", "Puedes pedir que lo reparen, que lo cambien o que te devuelvan el dinero."], "El vendedor no puede cobrarte por una reparación cubierta por la garantía.", "Ley 1480 de 2011 (Estatuto del Consumidor)", ["#consumidor", "#garantia"]],
 ["Licencia de maternidad", "👶", "casa", "Si eres mamá trabajadora, tienes derecho a una licencia de maternidad pagada.", ["Son 18 semanas con tu salario.", "Tu empleador no puede despedirte por estar embarazada."], "Esa protección se llama fuero de maternidad.", "Ley 1822 de 2017; Código Sustantivo del Trabajo, art. 239", ["#maternidad", "#derechos"]],
];
const E = (tipo, voz, rotulo, entorno, emoji) => ({ tipo, voz, rotulo, entorno, personaje: "emoji", accion: "quieto", items: [], comparacion: null, cifra: null, emoji, dibujo: null });
const horas = ["08:00", "12:00", "19:00"];
const dia0 = new Date("2026-12-13T12:00:00Z");
const out = T.map(([tema, emoji, ent, gancho, esc, dato, fuente, tags], i) => ({
  fecha: new Date(dia0.getTime() + Math.floor(i / 3) * 86400000).toISOString().slice(0, 10), hora: horas[i % 3], tema,
  titulo: `${tema}: lo que debes saber ${emoji}`,
  descripcion: `Tus derechos, explicados fácil. Información general, no es asesoría legal. Fuente: ${fuente}.`,
  hashtags: ["#tusderechos", "#colombia", "#explicadofacil", "#aprende", ...tags],
  escenas: [
    E("gancho", gancho, tema.toUpperCase(), ent, emoji),
    ...esc.map((v, k) => E("escena", v, k === 0 ? "ASÍ FUNCIONA" : "A TENER EN CUENTA", ent, emoji)),
    E("dato", dato, "EL DATO", ent, emoji),
    E("cierre", "Guárdalo y compártelo con alguien que lo necesite.", "COMPÁRTELO", ent, emoji),
  ],
}));
writeFileSync(new URL("./guiones.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(out.length, "guiones", out[0].fecha, "→", out.at(-1).fecha);
