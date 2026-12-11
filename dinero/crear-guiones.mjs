// Genera dinero/guiones.json ("Dinero para principiantes", cuenta sofichar09 de TikTok).
// Cada tema: [tema, emoji, entorno, gancho, [escena1, escena2], dato, fuente, hashtags]
import { writeFileSync } from "node:fs";
const T = [
 ["Qué es un CDT", "🏦", "casa", "Hay una forma de que el banco te pague por prestarle tu plata: el CDT.", ["Es un certificado de depósito a término: dejas tu dinero quieto por un plazo fijo.", "Al final, el banco te devuelve tu dinero con intereses."], "Si lo sacas antes de tiempo, normalmente pierdes parte de los intereses o debes venderlo.", "Superintendencia Financiera de Colombia: CDT", ["#cdt", "#ahorro"]],
 ["Cómo te protege Fogafín", "🛡️", "casa", "¿Qué pasa con tu plata si el banco quiebra?", ["En Colombia existe un seguro de depósitos que administra Fogafín.", "Protege tus ahorros en cuentas, CDT y otros depósitos de entidades vigiladas."], "Cubre hasta 50 millones de pesos por persona en cada entidad.", "Fogafín: seguro de depósitos", ["#fogafin", "#ahorro"]],
 ["Qué es la inflación", "📈", "calle", "¿Por qué con la misma plata cada año te alcanza para menos?", ["Se llama inflación: los precios suben con el tiempo.", "Si tu dinero está quieto y los precios suben, cada peso compra menos."], "En 2022 la inflación anual en Colombia superó el 13 %, la más alta en más de 20 años.", "DANE: IPC y inflación anual", ["#inflacion", "#economia"]],
 ["La tarjeta de crédito", "💳", "casa", "La tarjeta de crédito no es tu plata: es un préstamo.", ["Si pagas todo antes de la fecha límite, normalmente no pagas intereses.", "Si pagas solo el mínimo, el saldo que queda genera intereses."], "La ley fija un tope máximo a las tasas, la tasa de usura, que certifica la Superintendencia Financiera.", "Superintendencia Financiera: tasa de usura", ["#tarjetadecredito", "#deudas"]],
 ["El fondo de emergencia", "🚨", "casa", "Antes de invertir, casi todos los expertos recomiendan primero esto.", ["Un fondo de emergencia: dinero guardado para imprevistos.", "Una guía común es juntar entre 3 y 6 meses de tus gastos básicos."], "Así, si pierdes el empleo o se daña algo, no tienes que endeudarte.", "Educación financiera: recomendación general", ["#ahorro", "#finanzaspersonales"]],
 ["El interés compuesto", "🌱", "casa", "Hay una fuerza que hace crecer el dinero casi sola: el interés compuesto.", ["Ganas intereses sobre tu dinero y también sobre los intereses que ya ganaste.", "Con el tiempo, el crecimiento se acelera."], "Un millón de pesos al 10 % anual se convierte en cerca de 2,6 millones en 10 años.", "Cálculo: 1.000.000 por 1,1 elevado a la 10", ["#interescompuesto", "#ahorro"]],
 ["La regla 50/30/20", "🧮", "casa", "Una regla sencilla para repartir tu sueldo: 50, 30 y 20.", ["El 50 % para lo necesario, como arriendo, comida y transporte.", "El 30 % para gustos y el 20 % para ahorrar o pagar deudas."], "Es solo una guía: cada persona la ajusta a sus ingresos.", "Elizabeth Warren y Amelia Warren Tyagi, All Your Worth (2005)", ["#presupuesto", "#finanzaspersonales"]],
 ["El 4x1000", "🏧", "calle", "Cada vez que mueves tu plata en el banco, te cobran un impuesto: el 4x1000.", ["Es el 0,4 % de cada retiro o transferencia.", "Puedes marcar una cuenta de ahorros como exenta."], "La exención aplica hasta cierto monto mensual y solo en una cuenta por persona.", "Estatuto Tributario: Gravamen a los Movimientos Financieros", ["#4x1000", "#impuestos"]],
 ["Tu historial crediticio", "📋", "casa", "Los bancos revisan algo antes de prestarte: tu historial de crédito.", ["Registra si pagas a tiempo tus deudas.", "Se guarda en centrales de riesgo, como Datacrédito y TransUnion."], "Tienes derecho a consultar tu historial y a pedir que corrijan errores.", "Ley 1266 de 2008 (habeas data financiero)", ["#datacredito", "#credito"]],
];
const E = (tipo, voz, rotulo, entorno, emoji) => ({ tipo, voz, rotulo, entorno, personaje: "emoji", accion: "quieto", items: [], comparacion: null, cifra: null, emoji, dibujo: null });
const ROT = ["BANCO QUE TE PAGA","¿Y SI QUIEBRA EL BANCO?","¿TE ALCANZA MENOS?","NO ES TU PLATA","ANTES DE INVERTIR","LA FUERZA DEL DINERO","REPARTE TU SUELDO","TE COBRAN SIN AVISAR","LO QUE REVISA EL BANCO"];
const horas = ["08:00", "12:00", "19:00"];
const dia0 = new Date("2026-12-12T12:00:00Z");
const out = T.map(([tema, emoji, ent, gancho, esc, dato, fuente, tags], i) => ({
  fecha: new Date(dia0.getTime() + Math.floor(i / 3) * 86400000).toISOString().slice(0, 10), hora: horas[i % 3], tema,
  titulo: `Dinero fácil #${i + 1}: ${tema} ${emoji}`,
  descripcion: `Dinero para principiantes. Información educativa, no es asesoría financiera. Fuente: ${fuente}.`,
  hashtags: ["#dineroparaprincipiantes", "#finanzas", "#colombia", "#aprende", ...tags],
  escenas: [
    E("gancho", gancho, ROT[i], ent, emoji),
    ...esc.map((v, k) => E("escena", v, k === 0 ? `DINERO FÁCIL #${i + 1}` : "A TENER EN CUENTA", ent, emoji)),
    E("dato", dato, "EL DATO", ent, emoji),
    E("cierre", "¿Ya lo sabías? Comenta SÍ o NO y guárdalo para no olvidarlo. Mañana, otro dato que te ahorra plata.", "¿YA LO SABÍAS?", ent, emoji),
  ],
}));
writeFileSync(new URL("./guiones.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(out.length, "guiones", out[0].fecha, "→", out.at(-1).fecha);
