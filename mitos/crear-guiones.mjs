// Genera mitos/guiones.json (Mitos vs. realidad, cuenta curicol de TikTok) a partir de la lista de abajo.
// Cada mito: [mito, verdad, dato, fuente, emoji, entorno, hashtags]
import { writeFileSync } from "node:fs";
const M = [
 ["Solo usamos el 10 % del cerebro", "Usamos todo el cerebro, solo que no todas las zonas a la vez.", "Incluso dormido, tu cerebro sigue trabajando en casi todas sus áreas.", "Neurociencia: estudios de imágenes cerebrales", "🧠", "cerebro", ["#cerebro"]],
 ["Los toros se enfurecen con el color rojo", "Los toros no distinguen bien el rojo.", "Lo que los provoca es el movimiento de la capa, no su color.", "Biología: visión de los bovinos", "🐂", "parque", ["#animales"]],
 ["Los peces dorados tienen memoria de tres segundos", "Pueden recordar cosas durante meses.", "Hay estudios donde aprendieron horarios de comida y a pasar por laberintos.", "Estudios de aprendizaje en peces", "🐠", "oceano", ["#animales"]],
 ["Tronarte los dedos causa artritis", "No hay pruebas de que cause artritis.", "Un médico se tronó los dedos de una sola mano durante más de 60 años y no tuvo artritis en ninguna.", "Estudio del Dr. Donald Unger", "🖐️", "casa", ["#salud"]],
 ["Hay que esperar 30 minutos después de comer para nadar", "No hay evidencia de que sea peligroso.", "Lo importante es no nadar con malestar o cansancio extremo.", "Cruz Roja: recomendaciones de natación", "🏊", "oceano", ["#salud"]],
 ["Afeitarse hace que el vello salga más grueso", "El vello no cambia al afeitarlo.", "Solo parece más grueso porque la punta queda cortada y sin la parte fina.", "Dermatología: estudios sobre el vello", "🪒", "casa", ["#cuerpohumano"]],
 ["Los murciélagos son ciegos", "Los murciélagos sí ven.", "Además usan el sonido para orientarse de noche, y algunos ven muy bien.", "Zoología: murciélagos y ecolocalización", "🦇", "noche", ["#animales"]],
 ["La Gran Muralla China se ve desde el espacio a simple vista", "Desde el espacio no se ve a simple vista.", "Es larguísima, pero muy angosta, y su color se confunde con el terreno.", "NASA: observaciones desde la órbita", "🧱", "espacio", ["#curiosidades"]],
 ["Un rayo nunca cae dos veces en el mismo lugar", "Sí cae varias veces en el mismo lugar.", "El Empire State recibe unos veinte rayos cada año.", "Servicio Nacional de Meteorología de EE. UU.", "⚡", "cielo", ["#ciencia"]],
 ["Los camellos guardan agua en la joroba", "En la joroba guardan grasa, no agua.", "Esa grasa les da energía cuando no hay comida.", "Biología de los camélidos", "🐪", "parque", ["#animales"]],
 ["Las vacas tienen cuatro estómagos", "Tienen un solo estómago con cuatro compartimentos.", "Por eso pueden digerir el pasto y rumiarlo.", "Zoología de los rumiantes", "🐄", "parque", ["#animales"]],
 ["Dormir con el pelo mojado te da gripa", "La gripa la causan los virus, no el pelo mojado.", "El frío solo te incomoda, pero no te contagia.", "Medicina: causas del resfriado", "🤧", "casa", ["#salud"]],
 ["El azúcar vuelve hiperactivos a los niños", "Los estudios controlados no encuentran ese efecto.", "Casi siempre influye la fiesta, la emoción y lo que los padres esperan ver.", "Revisión científica publicada en JAMA, 1995", "🍬", "cocina", ["#salud"]],
 ["Los perros ven en blanco y negro", "Los perros sí ven colores, pero menos que tú.", "Distinguen sobre todo azules y amarillos, y confunden el rojo y el verde.", "Oftalmología veterinaria", "🐶", "parque", ["#animales"]],
 ["Colón demostró que la Tierra era redonda", "Ya se sabía desde hace más de dos mil años.", "El griego Eratóstenes calculó el tamaño de la Tierra hacia el año 240 antes de Cristo.", "Historia de la ciencia: Eratóstenes", "🌍", "espacio", ["#historia"]],
];
const E = (tipo, voz, rotulo, entorno, emoji) => ({ tipo, voz, rotulo, entorno, personaje: "emoji", accion: "quieto", items: [], comparacion: null, cifra: null, emoji, dibujo: null });
const horas = ["09:00", "14:00", "20:00"];
const dia0 = new Date("2026-12-12T12:00:00Z");
const out = M.map(([mito, verdad, dato, fuente, emoji, ent, tags], i) => {
  const d = new Date(dia0.getTime() + Math.floor(i / 3) * 86400000).toISOString().slice(0, 10);
  return {
    fecha: d, hora: horas[i % 3], tema: `Mito: ${mito}`,
    titulo: `Mito o realidad: ${mito.toLowerCase()} ${emoji}`,
    descripcion: `Mitos vs. realidad. ${verdad} Fuente: ${fuente}.`,
    hashtags: ["#mitos", "#mitosvsrealidad", "#sabiasque", "#aprende", ...tags],
    escenas: [
      E("gancho", `Te mintieron toda la vida: ${mito.toLowerCase()}.`, "MITO", ent, emoji),
      E("escena", `La verdad: ${verdad}`, "REALIDAD", ent, emoji),
      E("dato", dato, "EL DATO", ent, emoji),
      E("cierre", "¿Tú también lo creías? Cuéntamelo en los comentarios.", "¿LO CREÍAS?", ent, emoji),
    ],
  };
});
writeFileSync(new URL("./guiones.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(out.length, "guiones", out[0].fecha, "→", out.at(-1).fecha);
