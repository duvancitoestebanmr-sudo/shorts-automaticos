// Estilo "dinero" (serie "Dinero para principiantes"): look de app financiera, distinto al garabato de los demás canales.
// Fondo azul petróleo con cuadrícula y monedas flotando, tarjetas de vidrio, verde menta y dorado, cifras con anillo.
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { useDuracionEscena } from "../auto/duracion";
import type { EscenaGuion } from "../auto/tipos";

const { fontFamily } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });
const MENTA = "#14e3a8";
const ORO = "#ffc83d";
const AZUL = "#06151f";

const FONDOS = [
  ["#06151f", "#0a3a3a"],
  ["#0a1230", "#0d3b5c"],
  ["#12102b", "#0c3b45"],
  ["#071d1a", "#173a2e"],
];

const ease = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const miles = (n: number) => Math.round(n).toLocaleString("es-CO");

const Fondo: React.FC<{ variante: number }> = ({ variante }) => {
  const frame = useCurrentFrame();
  const [a, b] = FONDOS[variante % FONDOS.length];
  const monedas = Array.from({ length: 9 }, (_, i) => {
    const x = (i * 197 + variante * 61) % 1000 + 40;
    const vel = 0.7 + ((i * 37) % 10) / 14;
    const y = 2100 - ((frame * vel * 3 + i * 260) % 2300);
    const tam = 60 + ((i * 53) % 60);
    return { x, y, tam, giro: Math.cos((frame + i * 11) / 14) };
  });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${a}, ${b})` }}>
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.045) 2px, transparent 2px)",
          backgroundSize: "90px 90px",
          transform: `translateY(${(frame * 0.6) % 90}px)`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, ${MENTA}22, transparent 60%)` }} />
      {monedas.map((m, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: m.x,
            top: m.y,
            width: m.tam,
            height: m.tam,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 30%, #ffe48a, ${ORO} 55%, #c98d00)`,
            boxShadow: "0 0 30px rgba(255,200,61,0.35)",
            opacity: 0.55,
            transform: `scaleX(${0.25 + Math.abs(m.giro) * 0.75})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily,
            fontWeight: 800,
            fontSize: m.tam * 0.55,
            color: "#8a5a00",
          }}
        >
          $
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ texto: string; y?: number }> = ({ texto, y = 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: s, transform: `translateY(${(1 - s) * -30}px)` }}>
      <div style={{ fontFamily, fontWeight: 800, fontSize: 46, letterSpacing: 4, color: AZUL, background: MENTA, borderRadius: 60, padding: "16px 44px", boxShadow: `0 0 40px ${MENTA}66` }}>💰 {texto}</div>
    </div>
  );
};

const Insignia: React.FC<{ emoji: string; y: number; tam?: number }> = ({ emoji, y, tam = 330 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 9, mass: 0.7 } });
  const flota = Math.sin(frame / 12) * 14;
  return (
    <div style={{ position: "absolute", top: y + flota, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ width: tam, height: tam, borderRadius: "50%", background: "rgba(255,255,255,0.08)", border: `5px solid ${MENTA}`, boxShadow: `0 0 80px ${MENTA}55, inset 0 0 60px ${MENTA}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: tam * 0.55 }}>{emoji}</div>
    </div>
  );
};

// Resalta números y palabras clave en dorado dentro de la frase
const Frase: React.FC<{ texto: string; tam: number }> = ({ texto, tam }) => {
  const frame = useCurrentFrame();
  const palabras = texto.split(" ");
  return (
    <div style={{ fontFamily, fontWeight: 800, fontSize: tam, lineHeight: 1.18, color: "#fff", textAlign: "center" }}>
      {palabras.map((p, i) => {
        const v = ease(frame, 6 + i * 2, 12 + i * 2);
        const clave = /\d/.test(p) || p.replace(/[^\p{L}]/gu, "").length >= 9;
        return (
          <span key={i} style={{ display: "inline-block", marginRight: 16, opacity: v, transform: `translateY(${(1 - v) * 24}px)`, color: clave ? ORO : "#fff" }}>
            {p}
          </span>
        );
      })}
    </div>
  );
};

const Tarjeta: React.FC<{ children: React.ReactNode; y: number; h?: number }> = ({ children, y, h }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 2, fps, config: { damping: 15 } });
  return (
    <div style={{ position: "absolute", top: y, left: 70, right: 70, height: h, transform: `translateY(${(1 - s) * 120}px) scale(${0.92 + 0.08 * s})`, opacity: s, background: "rgba(255,255,255,0.09)", border: "3px solid rgba(255,255,255,0.18)", borderRadius: 54, padding: "54px 46px", backdropFilter: "blur(6px)", boxShadow: "0 30px 80px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {children}
    </div>
  );
};

export const EscenaDinero: React.FC<{ escena: EscenaGuion; primera: boolean; indice?: number }> = ({ escena, indice = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = useDuracionEscena();
  const emoji = escena.emoji ?? "💰";
  const fondo = <Fondo variante={indice} />;

  if (escena.tipo === "gancho") {
    const s = spring({ frame, fps, config: { damping: 11 } });
    return (
      <AbsoluteFill>
        {fondo}
        <Insignia emoji={emoji} y={220} tam={400} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: 690, height: 420 }}>
          <div style={{ fontFamily, fontWeight: 800, fontSize: escena.rotulo.length > 20 ? 104 : 128, lineHeight: 1.05, textAlign: "center", color: "#fff", width: 940, transform: `scale(${0.6 + 0.4 * s})`, opacity: s, textShadow: `0 0 50px ${MENTA}88` }}>
            {escena.rotulo.split(" ").map((p, i) => (
              <span key={i} style={{ color: i % 3 === 1 ? ORO : "#fff" }}>{p} </span>
            ))}
          </div>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 1130, left: 0, right: 0, textAlign: "center", fontFamily, fontWeight: 600, fontSize: 44, color: MENTA, letterSpacing: 6, opacity: ease(frame, 14, 26) }}>DINERO PARA PRINCIPIANTES</div>
      </AbsoluteFill>
    );
  }

  if (escena.tipo === "lista") {
    return (
      <AbsoluteFill>
        {fondo}
        <Chip texto={escena.rotulo} />
        <Insignia emoji={emoji} y={290} tam={260} />
        {escena.items.slice(0, 4).map((it, i, arr) => {
          const s = spring({ frame: frame - Math.round(((i + 0.6) / arr.length) * dur * 0.7), fps, config: { damping: 13 } });
          return (
            <div key={it} style={{ position: "absolute", top: 640 + i * 190, left: 80, right: 80, transform: `translateX(${(1 - s) * 700}px)`, opacity: s, background: "rgba(255,255,255,0.1)", border: `3px solid ${i % 2 ? ORO : MENTA}`, borderRadius: 44, padding: "34px 40px", fontFamily, fontWeight: 800, fontSize: 56, color: "#fff", boxShadow: `0 0 40px ${i % 2 ? ORO : MENTA}33` }}>
              {it}
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }

  if (escena.tipo === "dato" && escena.cifra) {
    const { valor, unidad } = escena.cifra;
    const prog = ease(frame, 4, 4 + fps * 1.3);
    const cuenta = valor * prog;
    const R = 300;
    const C = 2 * Math.PI * R;
    const golpe = frame >= 4 + fps * 1.3 ? 1 + 0.1 * Math.exp(-(frame - (4 + fps * 1.3)) / 5) : 1;
    const txt = miles(cuenta);
    return (
      <AbsoluteFill>
        {fondo}
        <Chip texto={escena.rotulo} />
        <svg style={{ position: "absolute", top: 260, left: 190 }} width={700} height={700} viewBox="0 0 800 800">
          <circle cx={400} cy={400} r={R} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" strokeWidth={30} />
          <circle cx={400} cy={400} r={R} fill="none" stroke={MENTA} strokeWidth={30} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} transform="rotate(-90 400 400)" style={{ filter: `drop-shadow(0 0 18px ${MENTA})` }} />
        </svg>
        <AbsoluteFill style={{ top: 260, height: 700, alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily, fontWeight: 800, fontSize: txt.length > 7 ? 130 : txt.length > 4 ? 190 : 270, color: ORO, transform: `scale(${golpe})`, textShadow: `0 0 50px ${ORO}77`, lineHeight: 1 }}>{txt}</div>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 1060, left: 80, right: 80, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 56, color: "#fff", opacity: ease(frame, 14, 26), lineHeight: 1.15 }}>{unidad}</div>
      </AbsoluteFill>
    );
  }

  if (escena.tipo === "comparacion" && escena.comparacion) {
    const c = escena.comparacion;
    const max = Math.max(c.valorA, c.valorB, 1e-9);
    const wA = Math.max(90, 860 * (c.valorA / max)) * ease(frame, 5, 28);
    const t2 = Math.round(dur * 0.4);
    const p2 = ease(frame, t2, t2 + fps * 1.2);
    return (
      <AbsoluteFill>
        {fondo}
        <Chip texto={escena.rotulo} />
        <Insignia emoji={emoji} y={290} tam={260} />
        <div style={{ position: "absolute", top: 690, left: 100, fontFamily, fontWeight: 800, fontSize: 54, color: "#fff" }}>{c.etiquetaA}</div>
        <div style={{ position: "absolute", top: 770, left: 100, height: 120, width: wA, borderRadius: 30, background: `linear-gradient(90deg, ${MENTA}, #0fa37b)`, boxShadow: `0 0 40px ${MENTA}66`, display: "flex", alignItems: "center", paddingLeft: 30, fontFamily, fontWeight: 800, fontSize: 56, color: AZUL, whiteSpace: "nowrap" }}>{miles(c.valorA * ease(frame, 5, 28))}</div>
        <div style={{ position: "absolute", top: 960, left: 100, fontFamily, fontWeight: 800, fontSize: 54, color: "#fff", opacity: p2 }}>{c.etiquetaB}</div>
        <div style={{ position: "absolute", top: 1040, left: 100, height: 120, width: 860 * p2, borderRadius: 30, background: `linear-gradient(90deg, ${ORO}, #d9a000)`, boxShadow: `0 0 40px ${ORO}66`, display: "flex", alignItems: "center", paddingLeft: 30, fontFamily, fontWeight: 800, fontSize: 56, color: AZUL, whiteSpace: "nowrap", overflow: "hidden" }}>{p2 > 0.15 ? miles(c.valorB * p2) : ""}</div>
        <div style={{ position: "absolute", top: 1210, left: 0, right: 0, textAlign: "center", fontFamily, fontWeight: 600, fontSize: 50, color: MENTA, opacity: p2 }}>{c.unidad}</div>
      </AbsoluteFill>
    );
  }

  if (escena.tipo === "cierre") {
    const s = spring({ frame: frame - 10, fps, config: { damping: 10 } });
    return (
      <AbsoluteFill>
        {fondo}
        <Chip texto="DINERO FÁCIL" />
        <Insignia emoji="🤔" y={260} tam={300} />
        <div style={{ position: "absolute", top: 620, left: 60, right: 60, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 108, color: "#fff", lineHeight: 1.05, opacity: ease(frame, 4, 14) }}>
          ¿Ya lo <span style={{ color: ORO }}>sabías?</span>
        </div>
        <div style={{ position: "absolute", top: 830, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 50, transform: `scale(${s})` }}>
          <div style={{ fontFamily, fontWeight: 800, fontSize: 90, color: AZUL, background: MENTA, borderRadius: 50, padding: "26px 90px", boxShadow: `0 0 50px ${MENTA}77` }}>SÍ</div>
          <div style={{ fontFamily, fontWeight: 800, fontSize: 90, color: AZUL, background: ORO, borderRadius: 50, padding: "26px 90px", boxShadow: `0 0 50px ${ORO}77` }}>NO</div>
        </div>
        <div style={{ position: "absolute", top: 1050, left: 60, right: 60, textAlign: "center", fontFamily, fontWeight: 600, fontSize: 46, color: "#fff", opacity: ease(frame, 20, 32) }}>Coméntalo y guárdalo 🔖</div>
      </AbsoluteFill>
    );
  }

  // escena normal: insignia + tarjeta con la frase
  return (
    <AbsoluteFill>
      {fondo}
      <Chip texto={escena.rotulo} />
      <Insignia emoji={emoji} y={290} tam={300} />
      <Tarjeta y={650} h={520}>
        <Frase texto={escena.voz} tam={escena.voz.length > 95 ? 58 : 66} />
      </Tarjeta>
    </AbsoluteFill>
  );
};
