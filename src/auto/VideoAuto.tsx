import { DuracionEscena } from "./duracion";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { fontFamily } from "../font";
import { EscenaAuto } from "./EscenaAuto";
import { Escena2D } from "../auto2d/Escena2D";
import { EscenaGarabato } from "../garabato/EscenaGarabato";
import type { Palabra, PropsVideo } from "./tipos";

export const FPS_AUTO = 30;

const limpiar = (w: string) => w.replace(/[.,:;…!¡?¿"«»]+$/g, "").replace(/^[¡¿"«]+/, "");

// Palabras clave en amarillo: números y palabras largas que no son conectores
const CONECTORES = new Set(["porque", "cuando", "también", "entonces", "aunque", "mientras", "después", "siempre", "nuestro", "nuestra"]);
const resaltar = (w: string) => {
  const c = limpiar(w).toLowerCase();
  return /\d/.test(c) || (c.length >= 7 && !CONECTORES.has(c));
};

const Subtitulos: React.FC<{ palabras: Palabra[] }> = ({ palabras }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const idx = palabras.findLastIndex((p) => s >= p.inicio && s < p.fin + 0.25);
  if (idx === -1) return null;
  const p = palabras[idx];
  const pop = spring({ frame: frame - Math.round(p.inicio * fps), fps, config: { damping: 12, mass: 0.5 } });
  const texto = limpiar(p.texto);
  if (!texto) return null;
  const clave = resaltar(p.texto);
  // las palabras clave saltan más grandes y con un pequeño giro
  const giro = clave ? (idx % 2 ? 3 : -3) : 0;
  const extra = clave ? 1.08 : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1180,
          fontFamily,
          fontWeight: 700,
          fontSize: texto.length > 11 ? 96 : 118,
          color: clave ? "#FFD23F" : "#FFFFFF",
          WebkitTextStroke: "14px #111",
          paintOrder: "stroke fill",
          textShadow: "0 10px 0 rgba(0,0,0,0.35)",
          transform: `scale(${interpolate(pop, [0, 1], [0.6, extra])}) rotate(${giro}deg)`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

// Entrada de cada escena (menos la primera): se alternan 3 estilos para que los cortes tengan energía
const Transicion: React.FC<{ indice: number; children: React.ReactNode }> = ({ indice, children }) => {
  const frame = useCurrentFrame();
  if (indice === 0) return <>{children}</>;
  const p = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const estilo = indice % 3;
  const transform =
    estilo === 0
      ? `scale(${1.3 - 0.3 * p})` // zoom de golpe
      : estilo === 1
        ? `translateX(${(1 - p) * 100}%) rotate(${(1 - p) * 4}deg)` // barrido lateral
        : `scale(${1.12 - 0.12 * p})`; // destello
  const destello = estilo === 2 ? interpolate(frame, [0, 7], [0.85, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ transform }}>
      {children}
      {destello > 0 ? <AbsoluteFill style={{ backgroundColor: "#fff", opacity: destello }} /> : null}
    </AbsoluteFill>
  );
};

// Barra de progreso arriba: muestra que el video es corto y anima a verlo completo
const BarraProgreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14, background: "rgba(0,0,0,0.35)" }} />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 14,
          width: `${Math.min(100, (frame / Math.max(1, total - 1)) * 100)}%`,
          background: "linear-gradient(90deg, #FFD23F, #ff7a3d)",
          borderRadius: "0 7px 7px 0",
        }}
      />
    </AbsoluteFill>
  );
};

export const VideoAuto: React.FC<PropsVideo> = ({ guion, audio, palabras, cortes, duracion, estilo }) => {
  const total = Math.round(duracion * FPS_AUTO);
  const Escena = estilo === "garabato" ? EscenaGarabato : estilo === "2d" ? Escena2D : EscenaAuto;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {guion.escenas.map((escena, i) => {
        const desde = Math.round(cortes[i] * FPS_AUTO);
        const hasta = i + 1 < cortes.length ? Math.round(cortes[i + 1] * FPS_AUTO) : total;
        return (
          <Sequence key={i} from={desde} durationInFrames={Math.max(1, hasta - desde)} name={`${i + 1}-${escena.tipo}`}>
            <DuracionEscena.Provider value={Math.max(1, hasta - desde)}>
              <Transicion indice={i}>
                <Escena escena={escena} primera={i === 0} indice={i} />
              </Transicion>
            </DuracionEscena.Provider>
          </Sequence>
        );
      })}
      <BarraProgreso total={total} />
      <Subtitulos palabras={palabras} />
      {audio ? <Html5Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};

export const calcularMetadatos: CalculateMetadataFunction<PropsVideo> = ({ props }) => ({
  durationInFrames: Math.max(30, Math.round(props.duracion * FPS_AUTO)),
});
