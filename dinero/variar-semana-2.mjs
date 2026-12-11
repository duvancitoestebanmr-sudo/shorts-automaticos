// Da variedad visual a los 21 guiones nuevos (15 al 21 dic): fondos distintos, monito o emoji, listas, cifras que
// cuentan y comparaciones. Solo cambia campos visuales (no la voz). Se puede correr varias veces.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const ruta = new URL("./guiones.json", import.meta.url);
copyFileSync(ruta, new URL("./guiones.antes-de-variar.json", import.meta.url));
const g = JSON.parse(readFileSync(ruta, "utf8"));
// tema: { ent, pers, acc, lista (items de la 2.ª escena), cifra (en el dato), comp (2.ª escena como barras) }
const V = {
  "Qué es el IVA": { ent: "calle", pers: "persona", acc: "caminar", cifra: { valor: 19, unidad: "% de IVA" } },
  "Cuenta de ahorros o cuenta corriente": { ent: "casa", pers: "emoji", acc: "quieto", lista: ["💰 Ahorros: guardar", "🧾 Corriente: mover plata"] },
  "Tasa efectiva anual y tasa nominal": { ent: "cielo", pers: "persona", acc: "esperar", lista: ["❌ Nominal: no cuenta todo", "✅ Efectiva anual: para comparar"] },
  "La prima de servicios": { ent: "navidad", pers: "emoji", acc: "saltar", cifra: { valor: 20, unidad: "de diciembre, fecha límite" } },
  "Las cesantías": { ent: "casa", pers: "persona", acc: "quieto", cifra: { valor: 12, unidad: "% anual de intereses" } },
  "Págate primero a ti": { ent: "cocina", pers: "emoji", acc: "saltar", lista: ["1️⃣ Primero: tu ahorro", "2️⃣ Después: tus gastos"] },
  "Cómo hacer tu primer presupuesto": { ent: "casa", pers: "persona", acc: "esperar", lista: ["🏠 Fijos: arriendo, servicios", "🎉 Variables: salidas, antojos"] },
  "Los gastos hormiga": { ent: "calle", pers: "emoji", acc: "caminar", comp: { etiquetaA: "Por día", valorA: 5000, etiquetaB: "Al mes", valorB: 150000, unidad: "pesos" } },
  "Bola de nieve o avalancha": { ent: "navidad", pers: "persona", acc: "caminar", lista: ["⛄ Bola de nieve: la más pequeña", "🏔️ Avalancha: la de más interés"] },
  "El crédito de libranza": { ent: "calle", pers: "emoji", acc: "quieto" },
  "El gota a gota": { ent: "noche", pers: "persona", acc: "esperar" },
  "Cómo saber si una entidad está vigilada": { ent: "casa", pers: "emoji", acc: "saltar", lista: ["🔍 Busca en la Superfinanciera", "🚫 Si no aparece, no le des plata"] },
  "El banco nunca te pide tu clave": { ent: "noche", pers: "emoji", acc: "quieto", lista: ["🚫 Tu clave", "🚫 El código del celular", "🚫 La tarjeta completa"] },
  "Cómo mejorar tu historial crediticio": { ent: "cielo", pers: "persona", acc: "saltar", lista: ["✅ Paga a tiempo", "✅ No uses todo el cupo"] },
  "El deducible de un seguro": { ent: "parque", pers: "emoji", acc: "quieto" },
  "Qué hacer con tu prima": { ent: "navidad", pers: "persona", acc: "esperar", lista: ["💳 Deudas caras primero", "🚨 Tu fondo de emergencia", "🎁 Un gusto al final"] },
  "Compras a cuotas": { ent: "calle", pers: "emoji", acc: "caminar", lista: ["❓ ¿Hay intereses?", "📅 ¿Cuántos meses?", "🧮 ¿Cuánto es el total?"] },
  "El presupuesto de regalos": { ent: "navidad", pers: "persona", acc: "saltar" },
  "Qué es una acción": { ent: "cielo", pers: "emoji", acc: "quieto" },
  "Qué es un fondo de inversión colectiva": { ent: "parque", pers: "persona", acc: "esperar" },
  "Diversificar tu dinero": { ent: "cocina", pers: "emoji", acc: "saltar", lista: ["🏦 Un poco en CDT", "📊 Un poco en acciones", "🚨 Un poco de reserva"] },
};
let n = 0;
for (const x of g) {
  const v = V[x.tema];
  if (!v) continue;
  n++;
  x.escenas.forEach((e, i) => {
    if (e.tipo === "cierre") { e.entorno = v.ent; return; }
    e.entorno = v.ent;
    e.personaje = v.pers;
    e.accion = e.tipo === "gancho" ? "quieto" : v.acc;
    if (e.tipo === "escena" && i === 2) {
      if (v.lista) { e.tipo = "lista"; e.items = v.lista; }
      else if (v.comp) { e.tipo = "comparacion"; e.comparacion = v.comp; }
    }
    if (e.tipo === "dato" && v.cifra) e.cifra = v.cifra;
  });
}
writeFileSync(ruta, JSON.stringify(g, null, 2));
console.log(n, "guiones variados");
