// Escena con una imagen creada por IA, animada con cámara (zoom, paneo), capas con profundidad y brillos.
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useDuracionEscena } from "../auto/duracion";
import { useApariencia } from "../auto/apariencia";
import { Cifra, Corazones } from "../auto/EscenaAuto";
import { Pill, Sticker, ease } from "../scenes/common";
import type { EscenaGuion } from "../auto/tipos";

// Cinco movimientos de cámara; el gancho siempre usa el empuje rápido
const movimiento = (estilo: number, k: number) => {
  switch (estilo) {
    case 1: // empuje rápido hacia el centro
      return { s: 1.28 - 0.14 * k, x: 0, y: 0 };
    case 2: // paneo de derecha a izquierda
      return { s: 1.22, x: 45 - 90 * k, y: 0 };
    case 3: // se aleja
      return { s: 1.38 - 0.24 * k, x: 0, y: 20 * k };
    case 4: // sube despacio
      return { s: 1.2, x: 0, y: 55 - 110 * k };
    default: // se acerca con ligera deriva
      return { s: 1.1 + 0.16 * k, x: -24 * k, y: 12 * k };
  }
};
const ROTACION = [2, 4, 3, 0];

const Brillos: React.FC = () => {
  const frame = useCurrentFrame();
  const ap = useApariencia();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const f = (((frame / 140 + i / 16) % 1) + 1) % 1;
        const x = 70 + ((i * 197) % 940) + Math.sin(frame / 25 + i) * 26;
        const y = 1800 - f * 1700;
        const tam = 6 + ((i * 7) % 12);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: tam,
              height: tam,
              borderRadius: "50%",
              background: i % 3 ? "#ffffff" : ap.acento,
              boxShadow: `0 0 ${tam * 3}px ${tam}px ${i % 3 ? "rgba(255,255,255,0.55)" : ap.acento + "99"}`,
              opacity: Math.sin(f * Math.PI) * 0.8,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const EscenaIA: React.FC<{ escena: EscenaGuion; imagen: string; primera: boolean; indice?: number }> = ({
  escena,
  imagen,
  primera,
  indice = 0,
}) => {
  const frame = useCurrentFrame();
  const ap = useApariencia();
  const { fps } = useVideoConfig();
  const durationInFrames = useDuracionEscena();
  const k = ease(frame, 0, durationInFrames, 0, 1);
  const gancho = escena.tipo === "gancho";
  const cierre = escena.tipo === "cierre";
  const dato = escena.tipo === "dato" && escena.cifra;
  const kGancho = ease(frame, 0, fps * 1.2, 0, 1) * 0.7 + 0.3 * k;
  const estilo = gancho ? 1 : cierre ? 0 : ROTACION[(indice - 1 + 4 + ap.camara) % 4];
  const m = movimiento(estilo, gancho ? kGancho : k);
  const src = staticFile(imagen);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* fondo desenfocado y lento: da profundidad detrás de la imagen principal */}
      <AbsoluteFill style={{ transform: `scale(${1.5 + 0.05 * k}) translateX(${-m.x * 0.4}px)`, filter: "blur(30px) brightness(0.8)" }}>
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* imagen principal con la cámara */}
      <AbsoluteFill style={{ transform: `translate(${m.x}px, ${m.y}px) scale(${m.s})` }}>
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {/* sombra abajo y arriba para que los textos se lean sobre cualquier imagen */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)",
        }}
      />
      <Brillos />
      {dato ? <Cifra valor={escena.cifra!.valor} unidad={escena.cifra!.unidad} /> : null}
      {escena.rotulo ? (
        <Sticker text={escena.rotulo} top={210} size={escena.rotulo.length > 26 ? 88 : 104} instant={primera} delay={primera ? 0 : 6} />
      ) : null}
      {escena.tipo === "lista"
        ? escena.items.slice(0, 4).map((item, i, arr) => (
            <Pill key={item} text={item} x={540} y={560 + i * 140} delay={Math.round(((i + 0.5) / arr.length) * durationInFrames * 0.85)} color="acento" />
          ))
        : null}
      {cierre ? (
        <>
          <Corazones />
          <Sticker text="Cuéntamelo en los comentarios 👇" top={1640} delay={Math.round(durationInFrames * 0.4)} size={58} color="#ffffff" rotate={0} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
