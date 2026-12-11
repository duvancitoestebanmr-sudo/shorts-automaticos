// Escribe politica/guiones.json. Cada escena: [voz, rótulo, dibujo o emoji, texto bajo el emoji].
import fs from "node:fs";
const T = (tema, titulo, articulos, escenas) => ({ tema, titulo, articulos, escenas });
const temas = [
T("Qué hace el Congreso", "¿Qué hace el Congreso? 🏛️", "114, 132 y 135", [
 ["¿Sabes qué hace realmente el Congreso?","¿QUÉ HACE EL CONGRESO?","congreso"],
 ["Está formado por dos cámaras: el Senado y la Cámara de Representantes.","2 CÁMARAS","dosCamaras"],
 ["Primero: hace las leyes.","LEYES","ley"],
 ["Segundo: puede reformar la Constitución.","CONSTITUCIÓN","constitucion"],
 ["Tercero: vigila al Gobierno. Por ejemplo, puede citar a los ministros para que respondan.","VIGILA AL GOBIERNO","control"],
 ["Y a sus miembros los eliges tú, cada cuatro años. ¿Sabías esto?","TÚ LOS ELIGES","votar"]]),
T("Qué hace el presidente", "¿Qué hace el presidente? 🇨🇴", "115, 189, 190 y 197", [
 ["¿Qué puede hacer un presidente en Colombia?","¿QUÉ HACE EL PRESIDENTE?","presidente"],
 ["Es jefe de Estado y jefe de Gobierno.","JEFE DEL PAÍS","🇨🇴","JEFE DE ESTADO"],
 ["Dirige las relaciones con otros países.","OTROS PAÍSES","🌎","RELACIONES"],
 ["Y es el comandante supremo de las Fuerzas Armadas.","FUERZA PÚBLICA","🎖️","COMANDANTE"],
 ["Gobierna cuatro años, y no hay reelección.","SIN REELECCIÓN","📅","4 AÑOS"],
 ["¿Qué más quieres saber del presidente?","TE LEO","votar"]]),
T("Qué es la Corte Constitucional", "¿Qué es la Corte Constitucional? ⚖️", "239 y 241", [
 ["¿Quién puede tumbar una ley en Colombia?","¿QUIÉN TUMBA UNA LEY?","ley"],
 ["La Corte Constitucional cuida que se respete la Constitución.","LA GUARDIANA","constitucion"],
 ["Si una ley va en contra de ella, la puede dejar sin efecto.","SIN EFECTO","⚖️","LA CORTE DECIDE"],
 ["Y cualquier ciudadano puede demandar una ley.","TÚ PUEDES","🙋","DEMANDAR"],
 ["Sus magistrados los elige el Senado, por ocho años.","8 AÑOS","🧑‍⚖️","MAGISTRADOS"],
 ["¿Conocías esta Corte?","¿LA CONOCÍAS?","congreso"]]),
T("Qué es la tutela", "¿Qué es la tutela? 🛡️", "86", [
 ["¿Te negaron un derecho fundamental? Existe la tutela.","¿QUÉ ES LA TUTELA?","🛡️","TUTELA"],
 ["Sirve para proteger tus derechos fundamentales cuando están en riesgo.","PROTEGE TUS DERECHOS","❤️","DERECHOS"],
 ["La presentas ante un juez, y no necesitas abogado.","ANTE UN JUEZ","🧑‍⚖️","SIN ABOGADO"],
 ["El juez tiene máximo diez días para decidir.","MÁXIMO 10 DÍAS","⏱️","10 DÍAS"],
 ["¿Sabías que podías hacerlo tú?","COMPÁRTELO","🙋","TÚ PUEDES"]]),
T("Derecho de petición", "Derecho de petición: úsalo 📝", "23 (y Ley 1755 de 2015)", [
 ["¿Una entidad no te responde? Usa este derecho.","¿NO TE RESPONDEN?","🤐","SILENCIO"],
 ["Se llama derecho de petición.","DERECHO DE PETICIÓN","📝","PETICIÓN"],
 ["Puedes pedir información o soluciones, siempre con respeto.","PIDE CON RESPETO","✉️","ESCRIBE"],
 ["Por regla general, tienen quince días hábiles para responder.","15 DÍAS HÁBILES","📅","15 DÍAS"],
 ["¿A qué entidad le escribirías?","TE LEO","🙋","¿A QUIÉN?"]]),
T("Hábeas corpus", "¿Qué es el hábeas corpus? 🔓", "30", [
 ["¿Qué pasa si detienen a alguien ilegalmente?","¿DETENCIÓN ILEGAL?","🚔","DETENIDO"],
 ["Existe un recurso llamado hábeas corpus.","HÁBEAS CORPUS","🔓","LIBERTAD"],
 ["Se pide ante cualquier juez, y otra persona puede pedirlo por ti.","ANTE UN JUEZ","🧑‍⚖️","CUALQUIER JUEZ"],
 ["Y debe resolverse en máximo treinta y seis horas.","36 HORAS","⏱️","36 HORAS"],
 ["Guarda este video, puede servirte.","GUÁRDALO","📌","GUARDAR"]]),
T("Hábeas data", "Tus datos son tuyos: hábeas data 🔐", "15", [
 ["¿Sabes qué datos tienen sobre ti?","¿Y TUS DATOS?","🗂️","TUS DATOS"],
 ["El hábeas data es tu derecho a conocerlos.","HÁBEAS DATA","🔍","CONOCER"],
 ["También puedes actualizarlos.","ACTUALIZAR","🔄","ACTUALIZAR"],
 ["Y corregirlos si están mal, por ejemplo en una central de riesgo.","CORREGIR","✏️","CORREGIR"],
 ["¿Alguna vez revisaste tus datos?","TE LEO","📱","¿YA REVISASTE?"]]),
T("Las tres ramas del poder", "Las 3 ramas del poder 🌳", "113", [
 ["¿Por qué en Colombia el poder está repartido?","EL PODER SE REPARTE","🌳","3 RAMAS"],
 ["La rama legislativa hace las leyes.","LEGISLATIVA","dosCamaras"],
 ["La rama ejecutiva gobierna.","EJECUTIVA","presidente"],
 ["Y la rama judicial imparte justicia.","JUDICIAL","⚖️","JUSTICIA"],
 ["Trabajan separadas, pero colaboran entre sí. ¿Lo sabías?","SEPARADAS PERO UNIDAS","🤝","COLABORAN"]]),
T("Quién puede votar", "¿Quién puede votar? 🗳️", "98, 99 y 258", [
 ["¿Desde qué edad se puede votar en Colombia?","¿DESDE QUÉ EDAD?","votar"],
 ["Desde los dieciocho años, si eres ciudadano colombiano.","18 AÑOS","🎂","18"],
 ["Votar es un derecho y también un deber.","DERECHO Y DEBER","🤝","TU DEBER"],
 ["El voto es secreto: marcas a solas en un cubículo.","VOTO SECRETO","🤫","SECRETO"],
 ["¿Ya votaste alguna vez?","TE LEO","🙋","¿YA VOTASTE?"]]),
T("El voto en blanco", "¿Para qué sirve el voto en blanco? ⬜", "258", [
 ["¿El voto en blanco sirve para algo?","¿SIRVE VOTAR EN BLANCO?","⬜","EN BLANCO"],
 ["Sirve para decir que ninguna opción te convence.","NINGUNO ME CONVENCE","🤔","NINGUNO"],
 ["Y en algunas elecciones, si es mayoría de los votos válidos, se repiten.","SE REPITEN","🔁","OTRA VEZ"],
 ["Pero solo se repiten una vez.","UNA SOLA VEZ","1️⃣","UNA VEZ"],
 ["¿Sabías que tenía este poder?","¿LO SABÍAS?","votar"]]),
T("Mecanismos de participación", "Así puedes participar, además de votar ✋", "103", [
 ["¿Crees que solo participas cuando votas?","¿SOLO VOTAR?","votar"],
 ["Con el referendo se aprueban o rechazan normas.","REFERENDO","📜","SÍ O NO"],
 ["Con la consulta popular te preguntan sobre un tema importante.","CONSULTA POPULAR","❓","TE PREGUNTAN"],
 ["En el cabildo abierto hablas directamente con tus autoridades locales.","CABILDO ABIERTO","🗣️","HABLAS TÚ"],
 ["Y los ciudadanos también pueden proponer leyes.","PROPONER LEYES","ley"],
 ["¿Cuál no conocías?","TE LEO","🙋","¿CUÁL?"]]),
T("La revocatoria del mandato", "¿Se puede sacar a un alcalde? 🗳️", "103 y 259", [
 ["¿Se puede sacar a un alcalde antes de tiempo?","¿SE PUEDE SACAR?","🏙️","ALCALDÍA"],
 ["Sí. Se llama revocatoria del mandato.","REVOCATORIA","🔚","REVOCATORIA"],
 ["También aplica para los gobernadores.","Y GOBERNADORES","🗺️","DEPARTAMENTO"],
 ["Quien los elige les impone el programa que presentaron.","SU PROGRAMA","📋","CUMPLIR"],
 ["La deciden los ciudadanos en las urnas. ¿Lo sabías?","DECIDEN LOS CIUDADANOS","votar"]]),
T("Qué hace un alcalde", "¿Qué hace un alcalde? 🏙️", "314 y 315", [
 ["¿Qué hace de verdad el alcalde de tu municipio?","¿QUÉ HACE EL ALCALDE?","🏙️","MUNICIPIO"],
 ["Dirige la administración y representa al municipio.","DIRIGE","🧭","ADMINISTRA"],
 ["Es la primera autoridad de policía del municipio.","ORDEN PÚBLICO","🚓","ORDEN"],
 ["Y presenta proyectos al concejo municipal.","PRESENTA PROYECTOS","📋","PROYECTOS"],
 ["Gobierna cuatro años, sin reelección inmediata.","4 AÑOS","📅","4 AÑOS"],
 ["¿Qué le pedirías al tuyo?","TE LEO","🙋","¿QUÉ PIDES?"]]),
T("Qué hace el concejo municipal", "¿Qué hace el concejo municipal? 🏢", "312 y 313", [
 ["¿Sabes quién vigila al alcalde?","¿QUIÉN LO VIGILA?","🔍","CONTROL"],
 ["El concejo municipal, elegido por votación popular.","CONCEJO","🏢","CONCEJO"],
 ["Tiene entre siete y veintiún integrantes, según la población.","DE 7 A 21","👥","CONCEJALES"],
 ["Aprueba el plan de desarrollo, los impuestos y los gastos locales.","PLAN E IMPUESTOS","💰","APRUEBA"],
 ["¿Conoces a algún concejal?","¿CONOCES UNO?","votar"]]),
T("Qué hace un gobernador", "¿Qué hace un gobernador? 🗺️", "303 y 305", [
 ["¿Para qué sirve un gobernador?","¿QUÉ HACE EL GOBERNADOR?","🗺️","DEPARTAMENTO"],
 ["Dirige la administración de todo el departamento.","DIRIGE","🧭","ADMINISTRA"],
 ["Representa al presidente en temas de orden público.","ORDEN PÚBLICO","🚓","ORDEN"],
 ["E impulsa el desarrollo de su territorio.","DESARROLLO","🛣️","OBRAS"],
 ["Lo eliges por cuatro años. ¿Sabes quién es el tuyo?","¿QUIÉN ES EL TUYO?","votar"]]),
T("Qué es la asamblea departamental", "¿Qué es la asamblea departamental? 👥", "299 y 300", [
 ["¿Has oído hablar de los diputados en Colombia?","¿DIPUTADOS?","👥","DIPUTADOS"],
 ["Forman la asamblea de cada departamento.","LA ASAMBLEA","🏢","ASAMBLEA"],
 ["Aprueban normas llamadas ordenanzas.","ORDENANZAS","📜","NORMAS"],
 ["También hacen control político a la gobernación.","CONTROL","🔍","VIGILAN"],
 ["Son entre once y treinta y uno. ¿Lo sabías?","DE 11 A 31","votar"]]),
T("Qué hace la Fiscalía", "¿Qué hace la Fiscalía? 🔎", "249 y 250", [
 ["¿La Fiscalía puede condenar a alguien?","¿LA FISCALÍA CONDENA?","🔎","FISCALÍA"],
 ["No. Su trabajo es investigar los delitos.","INVESTIGA","🕵️","INVESTIGAR"],
 ["Lleva los casos ante los jueces, y ellos deciden.","DECIDEN LOS JUECES","🧑‍⚖️","EL JUEZ"],
 ["Al Fiscal General lo elige la Corte Suprema, por cuatro años.","4 AÑOS","📅","FISCAL"],
 ["¿Tenías clara la diferencia?","¿LO SABÍAS?","⚖️","JUSTICIA"]]),
T("Qué hace la Procuraduría", "¿Qué hace la Procuraduría? 👀", "275 y 277", [
 ["¿Quién vigila a los funcionarios públicos?","¿QUIÉN LOS VIGILA?","👀","VIGILAR"],
 ["La Procuraduría vigila que cumplan la Constitución y las leyes.","PROCURADURÍA","constitucion"],
 ["Puede investigarlos y sancionarlos por faltas disciplinarias.","SANCIONES","📋","DISCIPLINA"],
 ["Y defiende los intereses de la sociedad.","LA SOCIEDAD","👥","TODOS"],
 ["¿La confundías con la Fiscalía?","NO ES LA FISCALÍA","🤔","¿CUÁL ES?"]]),
T("Qué hace la Contraloría", "¿Qué hace la Contraloría? 💰", "267", [
 ["¿Quién vigila la plata de todos?","¿Y LA PLATA PÚBLICA?","💰","DINERO"],
 ["La Contraloría General de la República.","CONTRALORÍA","🏢","CONTRALORÍA"],
 ["Revisa cómo se manejan los recursos y bienes públicos.","REVISA LAS CUENTAS","🧾","CUENTAS"],
 ["También a los particulares que manejan dinero público.","PRIVADOS TAMBIÉN","🔍","CONTROL"],
 ["¿En qué quisieras que se invirtiera mejor?","TE LEO","🙋","¿EN QUÉ?"]]),
T("Qué hace el Defensor del Pueblo", "¿Qué hace el Defensor del Pueblo? 🤝", "281 y 282", [
 ["¿Quién te orienta si vulneran tus derechos?","¿QUIÉN TE ORIENTA?","🤝","DEFENSOR"],
 ["El Defensor del Pueblo promueve los derechos humanos.","DERECHOS HUMANOS","❤️","DERECHOS"],
 ["Orienta a las personas sobre cómo defenderlos.","ORIENTA","🧭","ORIENTA"],
 ["Y puede presentar tutelas y hábeas corpus.","PUEDE ACTUAR","🛡️","TUTELAS"],
 ["¿Sabías que podías acudir a la Defensoría?","¿LO SABÍAS?","🙋","ACUDE"]]),
T("Para qué sirve el vicepresidente", "¿Para qué sirve el vicepresidente? 🔄", "202", [
 ["¿Qué pasa si falta el presidente?","¿Y SI FALTA?","presidente"],
 ["Lo reemplaza el vicepresidente.","VICEPRESIDENTE","🔄","REEMPLAZO"],
 ["Se elige el mismo día y en la misma fórmula que el presidente.","MISMA FÓRMULA","votar"],
 ["Lo reemplaza en faltas temporales o definitivas.","TEMPORAL O DEFINITIVA","⏱️","CUANDO FALTE"],
 ["Y su periodo es el mismo. ¿Lo sabías?","MISMO PERIODO","📅","4 AÑOS"]]),
];
const DIBUJOS = new Set(["congreso","dosCamaras","ley","constitucion","control","votar","presidente"]);
const horas = ["08:00","12:00","19:00"];
const salida = temas.map((t, n) => ({
  fecha: new Date(Date.UTC(2026, 11, 11 + Math.floor(n / 3))).toISOString().slice(0, 10),
  hora: horas[n % 3],
  tema: t.tema,
  titulo: t.titulo,
  descripcion: `Explicado fácil. Fuente: Constitución Política de Colombia, artículos ${t.articulos}.`,
  hashtags: ["#colombia", "#politica", "#explicadofacil", "#aprende"],
  escenas: t.escenas.map(([voz, rotulo, d, texto], i) => ({
    tipo: i === 0 ? "gancho" : i === t.escenas.length - 1 ? "cierre" : "escena",
    voz, rotulo, entorno: "calle", personaje: "persona", accion: "esperar", items: texto ? [texto] : [], comparacion: null, cifra: null,
    emoji: DIBUJOS.has(d) ? null : d,
    dibujo: DIBUJOS.has(d) ? d : "icono",
  })),
}));
fs.writeFileSync("politica/guiones.json", JSON.stringify(salida, null, 2));
console.log(salida.length, "guiones, del", salida[0].fecha, "al", salida.at(-1).fecha);
