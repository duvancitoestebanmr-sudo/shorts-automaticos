// Arranque del video (escena "gancho"): desde el primer fotograma hay un protagonista gigante en
// movimiento y una frase corta en grande. Reemplaza al muñeco quieto, que la gente pasaba de largo.
import { AbsoluteFill, Html5Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AparienciaCtx, useApariencia } from "./apariencia";
import type { EscenaGuion, PropsVideo } from "./tipos";

const EMOJI = /\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*/u;

// El emoji de la escena; si no tiene, el del rótulo o el del título
export const emojiDelGancho = (escena: EscenaGuion, titulo: string) =>
  escena.emoji || escena.rotulo.match(EMOJI)?.[0] || titulo.match(EMOJI)?.[0] || "🤯";

export const Gancho: React.FC<{ escena: EscenaGuion; titulo: string }> = ({ escena, titulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ap = useApariencia();
  const emoji = emojiDelGancho(escena, titulo);
  const frase = escena.rotulo.replace(new RegExp(EMOJI, "gu"), "").trim();
  const palabras = frase.split(/\s+/);

  // El protagonista ya se ve en el fotograma 0: entra enorme, rebota y sigue acercándose
  const golpe = spring({ frame, fps, config: { damping: 7, mass: 0.6, stiffness: 160 } });
  const escala = interpolate(golpe, [0, 1], [1.9, 1]) + frame * 0.0022;
  const temblor = Math.exp(-frame / 10) * Math.sin(frame * 2.2) * 28;
  const giro = Math.sin(frame / 7) * 7;
  const destello = interpolate(frame, [0, 6], [0.8, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#14121f", overflow: "hidden" }}>
      <Html5Audio src={staticFile("sfx/pop.mp3")} volume={0.7} />
      {/* rayos que giran detrás del protagonista */}
      <div
        style={{
          position: "absolute",
          left: 540 - 1600,
          top: 960 - 1600,
          width: 3200,
          height: 3200,
          background: `repeating-conic-gradient(${ap.acento}55 0deg 9deg, transparent 9deg 20deg)`,
          transform: `rotate(${frame * 1.4}deg)`,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 46%, ${ap.acento2}cc 0%, ${ap.acento2}00 42%, rgba(0,0,0,0.65) 100%)` }} />
      <div
        style={{
          position: "absolute",
          left: 540 + temblor,
          top: 960,
          fontSize: 520,
          lineHeight: 1,
          transform: `translate(-50%, -50%) scale(${escala}) rotate(${giro}deg)`,
          filter: "drop-shadow(10px 0 0 #fff) drop-shadow(-10px 0 0 #fff) drop-shadow(0 10px 0 #fff) drop-shadow(0 -10px 0 #fff) drop-shadow(0 30px 30px rgba(0,0,0,0.45))",
        }}
      >
        {emoji}
      </div>
      {/* frase corta: las dos primeras palabras ya están, las demás van cayendo muy rápido */}
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 50,
          width: 980,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 30,
          fontFamily: ap.fuente,
          fontWeight: 700,
          fontSize: frase.length > 22 ? 124 : 150,
          lineHeight: 1.08,
          textTransform: "uppercase",
        }}
      >
        {palabras.map((p, i) => {
          const entra = Math.max(0, i - 1) * 3;
          const s = spring({ frame: frame - entra, fps, config: { damping: 9, mass: 0.4 } });
          return (
            <span
              key={i}
              style={{
                color: i % 2 ? ap.acento : "#ffffff",
                WebkitTextStroke: "20px #111",
                paintOrder: "stroke fill",
                textShadow: "0 14px 0 rgba(0,0,0,0.35)",
                opacity: frame < entra ? 0 : 1,
                transform: `scale(${interpolate(s, [0, 1], [1.5, 1])})`,
              }}
            >
              {p}
            </span>
          );
        })}
      </div>
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: destello * 0.6 }} />
    </AbsoluteFill>
  );
};

// Portada (imagen fija para YouTube): pregunta de intriga, protagonista gigante, cara de sorpresa y frase corta
export const Portada: React.FC<PropsVideo> = ({ guion, apariencia }) => (
  <AparienciaCtx.Provider value={apariencia ?? null}>
    <Cartel escena={guion.escenas[0]} titulo={guion.titulo} />
  </AparienciaCtx.Provider>
);

const Cartel: React.FC<{ escena: EscenaGuion; titulo: string }> = ({ escena, titulo }) => {
  const ap = useApariencia();
  const frase = escena.rotulo.replace(new RegExp(EMOJI, "gu"), "").trim();
  const borde = "drop-shadow(10px 0 0 #fff) drop-shadow(-10px 0 0 #fff) drop-shadow(0 10px 0 #fff) drop-shadow(0 -10px 0 #fff)";
  const letra = { fontFamily: ap.fuente, fontWeight: 700, textAlign: "center", textTransform: "uppercase" } as const;
  return (
    <AbsoluteFill style={{ background: "#14121f", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 1600, top: 900 - 1600, width: 3200, height: 3200, background: `repeating-conic-gradient(${ap.acento}77 0deg 9deg, transparent 9deg 20deg)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 47%, #ffffffdd 0%, ${ap.acento2} 18%, ${ap.acento2}00 46%, rgba(0,0,0,0.7) 100%)` }} />
      <div style={{ position: "absolute", top: 270, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...letra, fontSize: 76, color: "#fff", background: "#e8132b", borderRadius: 26, padding: "12px 44px 18px", border: "9px solid #fff", transform: "rotate(-3deg)", boxShadow: "0 14px 0 rgba(0,0,0,0.35)" }}>
          ¿Sabías esto?
        </div>
      </div>
      <div style={{ position: "absolute", left: 540, top: 810, fontSize: 500, lineHeight: 1, transform: "translate(-50%, -50%) rotate(-8deg)", filter: `${borde} drop-shadow(0 34px 34px rgba(0,0,0,0.5))` }}>
        {emojiDelGancho(escena, titulo)}
      </div>
      <div style={{ position: "absolute", left: 790, top: 1040, fontSize: 270, lineHeight: 1, transform: "translate(-50%, -50%) rotate(10deg)", filter: borde }}>
        😱
      </div>
      <div style={{ ...letra, position: "absolute", top: 1200, left: 60, width: 960, fontSize: frase.length > 22 ? 132 : 160, lineHeight: 1.05, color: "#ffe500", WebkitTextStroke: "26px #111", paintOrder: "stroke fill", textShadow: "0 16px 0 rgba(0,0,0,0.4)" }}>
        {frase}
      </div>
    </AbsoluteFill>
  );
};
