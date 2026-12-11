// Genera mitos/guiones.json (Mitos vs. realidad, cuenta curicol de TikTok).
// Estructura pensada para retención: gancho con el mito en pantalla desde el primer cuadro, cambio visual
// cada escena, número de serie, cifra que cuenta hacia arriba cuando hay un dato numérico, y cierre que
// pide elegir (SÍ/NO) y deja un "bucle abierto" hacia el siguiente mito.
// Cada mito: [mito, hook, rotuloHook, verdad, porque, cifra|null, fuente, emoji, entorno, hashtags]
import { writeFileSync } from "node:fs";
const M = [
 ["Solo usamos el 10 % del cerebro", "Todos creen que solo usamos el 10 % del cerebro. Pero es mentira.", "¿10 % DEL CEREBRO?", "Usamos todo el cerebro, no solo una parte.", "Incluso mientras duermes, casi todas sus zonas siguen trabajando.", null, "Neurociencia: estudios de imágenes cerebrales", "🧠", "cerebro", ["#cerebro"]],
 ["Los toros se enfurecen con el color rojo", "Dicen que el rojo enfurece a los toros. Pero es mentira.", "¿EL ROJO ENFURECE?", "Los toros no distinguen bien el rojo.", "Lo que los provoca es el movimiento de la capa.", null, "Biología: visión de los bovinos", "🐂", "parque", ["#animales"]],
 ["Los peces dorados tienen memoria de tres segundos", "Dicen que un pez dorado solo recuerda tres segundos. Pero es falso.", "¿3 SEGUNDOS DE MEMORIA?", "Pueden recordar cosas durante meses.", "En estudios aprendieron horarios de comida y hasta a pasar por laberintos.", null, "Estudios de aprendizaje en peces", "🐠", "oceano", ["#animales"]],
 ["Tronarte los dedos causa artritis", "Te dijeron que tronarte los dedos te da artritis. Pero no es cierto.", "¿TRONAR LOS DEDOS?", "No hay pruebas de que cause artritis.", "Un médico se tronó los dedos de una sola mano durante años para comprobarlo.", { valor: 60, unidad: "años tronándose una mano" }, "Estudio del Dr. Donald Unger", "🖐️", "casa", ["#salud"]],
 ["Hay que esperar 30 minutos después de comer para nadar", "Seguro te prohibieron nadar justo después de comer. Pero no hay evidencia.", "¿ESPERAR 30 MINUTOS?", "No hay evidencia de que sea peligroso.", "Lo importante es no nadar con malestar o cansancio extremo.", { valor: 30, unidad: "minutos que nadie necesita esperar" }, "Cruz Roja: recomendaciones de natación", "🏊", "oceano", ["#salud"]],
 ["Afeitarse hace que el vello salga más grueso", "Te dijeron que afeitarte hace crecer el vello más grueso. Pero es falso.", "¿AFEITAR ENGRUESA?", "El vello no cambia al afeitarlo.", "Solo parece más grueso porque la punta queda cortada y sin la parte fina.", null, "Dermatología: estudios sobre el vello", "🪒", "casa", ["#cuerpohumano"]],
 ["Los murciélagos son ciegos", "Seguro creíste que los murciélagos son ciegos. Pero es mentira.", "¿MURCIÉLAGOS CIEGOS?", "Los murciélagos sí ven.", "Además usan el sonido para orientarse de noche, y algunos ven muy bien.", null, "Zoología: murciélagos y ecolocalización", "🦇", "noche", ["#animales"]],
 ["La Gran Muralla China se ve desde el espacio a simple vista", "Dicen que la Gran Muralla se ve desde el espacio. Pero es falso.", "¿SE VE DESDE EL ESPACIO?", "Desde el espacio no se ve a simple vista.", "Es larguísima, pero muy angosta, y su color se confunde con el terreno.", null, "NASA: observaciones desde la órbita", "🧱", "espacio", ["#curiosidades"]],
 ["Un rayo nunca cae dos veces en el mismo lugar", "Dicen que un rayo nunca cae dos veces en el mismo lugar. Pero es mentira.", "¿UN RAYO NO REPITE?", "Sí cae varias veces en el mismo lugar.", "El Empire State recibe rayos todos los años.", { valor: 20, unidad: "rayos al año en el Empire State" }, "Servicio Nacional de Meteorología de EE. UU.", "⚡", "cielo", ["#ciencia"]],
 ["Los camellos guardan agua en la joroba", "Todos creen que los camellos guardan agua en la joroba. Pero es falso.", "¿AGUA EN LA JOROBA?", "En la joroba guardan grasa, no agua.", "Esa grasa les da energía cuando no hay comida.", null, "Biología de los camélidos", "🐪", "parque", ["#animales"]],
 ["Las vacas tienen cuatro estómagos", "Dicen que las vacas tienen cuatro estómagos. Pero eso no es exacto.", "¿4 ESTÓMAGOS?", "Tienen un solo estómago con cuatro compartimentos.", "Por eso pueden digerir el pasto y rumiarlo.", { valor: 4, unidad: "compartimentos, no 4 estómagos" }, "Zoología de los rumiantes", "🐄", "parque", ["#animales"]],
 ["Dormir con el pelo mojado te da gripa", "Te dijeron que dormir con el pelo mojado te da gripa. Pero es falso.", "¿PELO MOJADO = GRIPA?", "La gripa la causan los virus, no el pelo mojado.", "El frío solo te incomoda, pero no te contagia.", null, "Medicina: causas del resfriado", "🤧", "casa", ["#salud"]],
 ["El azúcar vuelve hiperactivos a los niños", "Dicen que el azúcar vuelve hiperactivos a los niños. Pero la ciencia dice que no.", "¿AZÚCAR = HIPERACTIVIDAD?", "Los estudios controlados no encuentran ese efecto.", "Casi siempre influyen la fiesta, la emoción y lo que los adultos esperan ver.", null, "Revisión científica publicada en JAMA, 1995", "🍬", "cocina", ["#salud"]],
 ["Los perros ven en blanco y negro", "Todos creen que los perros ven en blanco y negro. Pero es falso.", "¿PERROS EN BLANCO Y NEGRO?", "Los perros sí ven colores, pero menos que tú.", "Distinguen sobre todo azules y amarillos, y confunden el rojo y el verde.", null, "Oftalmología veterinaria", "🐶", "parque", ["#animales"]],
 ["Colón demostró que la Tierra era redonda", "Te enseñaron que Colón demostró que la Tierra es redonda. Pero es falso.", "¿COLÓN Y LA TIERRA?", "Ya se sabía desde hace más de dos mil años.", "El griego Eratóstenes calculó el tamaño de la Tierra hacia el año 240 antes de Cristo.", { valor: 240, unidad: "años antes de Cristo: Eratóstenes la midió" }, "Historia de la ciencia: Eratóstenes", "🌍", "espacio", ["#historia"]],
];
const E = (tipo, voz, rotulo, entorno, emoji, cifra = null) => ({ tipo, voz, rotulo, entorno, personaje: "emoji", accion: "quieto", items: [], comparacion: null, cifra, emoji, dibujo: null });
const horas = ["09:00", "14:00", "20:00"];
const dia0 = new Date("2026-12-12T12:00:00Z");
const out = M.map(([mito, hook, rotuloHook, verdad, porque, cifra, fuente, emoji, ent, tags], i) => {
  const n = i + 1;
  const d = new Date(dia0.getTime() + Math.floor(i / 3) * 86400000).toISOString().slice(0, 10);
  const escenas = [
    E("gancho", hook, rotuloHook, ent, emoji),
    E("escena", verdad, `MITO #${n}: FALSO`, ent, emoji),
    E("escena", porque, "¿POR QUÉ?", ent, emoji),
  ];
  if (cifra) escenas.push(E("dato", "Mira este número.", "EL DATO", ent, emoji, cifra));
  escenas.push(E("cierre", "¿Tú lo creías? Comenta SÍ o NO, y quédate para el siguiente mito.", "¿LO CREÍAS?", ent, emoji));
  return {
    fecha: d, hora: horas[i % 3], tema: `Mito: ${mito}`,
    titulo: `Mito #${n}: ${mito.toLowerCase()}, ¿cierto o falso? ${emoji}`,
    descripcion: `Mitos vs. realidad #${n}. ${verdad} Fuente: ${fuente}.`,
    hashtags: ["#mitos", "#mitosvsrealidad", "#sabiasque", "#aprende", ...tags],
    escenas,
  };
});
writeFileSync(new URL("./guiones.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(out.length, "guiones", out[0].fecha, "→", out.at(-1).fecha);
