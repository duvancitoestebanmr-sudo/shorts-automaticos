import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../font";

export const Stage: React.FC<{ sky: string; skyBottom?: string; children: React.ReactNode }> = ({
  sky,
  skyBottom,
  children,
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${sky}, ${skyBottom ?? sky})` }}>
      <ThreeCanvas width={width} height={height} gl={{ antialias: true, alpha: true }} camera={{ fov: 40 }}>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** Rótulo grande estilo "sticker" que entra rebotando */
export const Sticker: React.FC<{
  text: string;
  top: number;
  delay?: number;
  color?: string;
  size?: number;
  rotate?: number;
  until?: number; // fotograma en que desaparece
  instant?: boolean; // visible desde el primer fotograma (para ganchos)
}> = ({ text, top, delay = 0, color = "#FFD23F", size = 104, rotate = -3, until, instant }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const raw = spring({ frame: frame - delay, fps, config: { damping: 10, mass: 0.6 } });
  const s = instant ? interpolate(raw, [0, 1], [0.75, 1]) : raw;
  if (frame < delay) return null;
  if (until !== undefined && frame >= until) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top,
          width: 980,
          textAlign: "center",
          fontFamily,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.05,
          color,
          WebkitTextStroke: "16px #111",
          paintOrder: "stroke fill",
          textShadow: "0 12px 0 rgba(0,0,0,0.3)",
          transform: `scale(${interpolate(s, [0, 1], [0.3, 1])}) rotate(${rotate}deg)`,
          opacity: instant ? 1 : interpolate(s, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Etiqueta tipo "pill" oscura como en las referencias (contadores, datos) */
export const Pill: React.FC<{
  text: string;
  x: number;
  y: number;
  delay?: number;
  color?: string;
}> = ({ text, x, y, delay = 0, color = "#fff" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 14 } });
  if (frame < delay) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        background: "rgba(20,20,28,0.82)",
        borderRadius: 26,
        padding: "14px 30px",
        fontFamily,
        fontWeight: 700,
        fontSize: 64,
        color,
        whiteSpace: "nowrap",
        boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
      }}
    >
      {text}
    </div>
  );
};

export const ease = (frame: number, from: number, to: number, a: number, b: number) =>
  interpolate(frame, [from, to], [a, b], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (x) => 1 - Math.pow(1 - x, 3),
  });
