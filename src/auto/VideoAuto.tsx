import { AbsoluteFill, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { fontFamily } from "../font";
import { EscenaAuto } from "./EscenaAuto";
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
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1180,
          fontFamily,
          fontWeight: 700,
          fontSize: texto.length > 11 ? 96 : 118,
          color: resaltar(p.texto) ? "#FFD23F" : "#FFFFFF",
          WebkitTextStroke: "14px #111",
          paintOrder: "stroke fill",
          textShadow: "0 10px 0 rgba(0,0,0,0.35)",
          transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])})`,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

export const VideoAuto: React.FC<PropsVideo> = ({ guion, audio, palabras, cortes, duracion }) => {
  const total = Math.round(duracion * FPS_AUTO);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {guion.escenas.map((escena, i) => {
        const desde = Math.round(cortes[i] * FPS_AUTO);
        const hasta = i + 1 < cortes.length ? Math.round(cortes[i + 1] * FPS_AUTO) : total;
        return (
          <Sequence key={i} from={desde} durationInFrames={Math.max(1, hasta - desde)} name={`${i + 1}-${escena.tipo}`}>
            <EscenaAuto escena={escena} primera={i === 0} />
          </Sequence>
        );
      })}
      <Subtitulos palabras={palabras} />
      {audio ? <Html5Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};

export const calcularMetadatos: CalculateMetadataFunction<PropsVideo> = ({ props }) => ({
  durationInFrames: Math.max(30, Math.round(props.duracion * FPS_AUTO)),
});
