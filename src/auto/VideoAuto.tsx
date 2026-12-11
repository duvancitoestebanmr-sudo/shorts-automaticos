import { DuracionEscena } from "./duracion";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CalculateMetadataFunction } from "remotion";
import { AparienciaCtx, useApariencia } from "./apariencia";
import { EscenaAuto } from "./EscenaAuto";
import { Gancho } from "./Gancho";
import { Escena2D } from "../auto2d/Escena2D";
import { EscenaIA } from "../ia/EscenaIA";
import { EscenaGarabato } from "../garabato/EscenaGarabato";
import { EscenaDinero } from "../dinero/EscenaDinero";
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
  const ap = useApariencia();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const idx = palabras.findLastIndex((p) => s >= p.inicio && s < p.fin + 0.25);
  if (idx === -1) return null;
  const p = palabras[idx];
  const pop = spring({ frame: frame - Math.round(p.inicio * fps), fps, config: { damping: 8, mass: 0.45, stiffness: 190 } });
  const texto = limpiar(p.texto);
  if (!texto) return null;
  const clave = resaltar(p.texto);
  // las palabras clave saltan más grandes y con un pequeño giro
  const giro = clave ? (idx % 2 ? 3 : -3) : 0;
  const extra = clave ? 1.08 : 1;
  const escala = interpolate(pop, [0, 1], [0.45, extra]);
  const brillo = clave ? `drop-shadow(0 0 22px ${ap.acento}) drop-shadow(0 0 48px ${ap.acento}88)` : "none";

  // Forma 1: la palabra dentro de una caja de color
  if (ap.subtitulos === 1) {
    return (
      <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: 1220,
            fontFamily: ap.fuente,
            fontWeight: 700,
            fontSize: texto.length > 11 ? 84 : 100,
            color: "#111",
            background: clave ? ap.acento : "#ffffff",
            padding: "8px 34px 14px",
            borderRadius: 26,
            border: "8px solid #111",
            boxShadow: `0 12px 0 ${ap.acento2}`,
            transform: `scale(${escala}) rotate(${giro}deg)`,
            filter: brillo,
          }}
        >
          {texto}
        </div>
      </AbsoluteFill>
    );
  }

  // Forma 2: frase corta de 3 palabras con la actual resaltada
  if (ap.subtitulos === 2) {
    const inicio = Math.floor(idx / 3) * 3;
    const grupo = palabras.slice(inicio, inicio + 3);
    return (
      <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: 1200,
            width: 1000,
            textAlign: "center",
            fontFamily: ap.fuente,
            fontWeight: 700,
            fontSize: 82,
            lineHeight: 1.1,
            WebkitTextStroke: "12px #111",
            paintOrder: "stroke fill",
            textShadow: "0 8px 0 rgba(0,0,0,0.35)",
          }}
        >
          {grupo.map((w, j) => {
            const actual = inicio + j === idx;
            const dicha = inicio + j <= idx;
            return (
              <span
                key={j}
                style={{
                  display: "inline-block",
                  margin: "0 14px",
                  color: actual ? ap.acento : "#ffffff",
                  opacity: dicha ? 1 : 0.45,
                  transform: actual ? `scale(${interpolate(pop, [0, 1], [0.85, 1.12])})` : "none",
                }}
              >
                {limpiar(w.texto)}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // Forma 0: una palabra gigante con borde
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 1180,
          fontFamily: ap.fuente,
          fontWeight: 700,
          fontSize: texto.length > 11 ? 96 : 118,
          color: clave ? ap.acento : "#FFFFFF",
          WebkitTextStroke: "14px #111",
          paintOrder: "stroke fill",
          textShadow: "0 10px 0 rgba(0,0,0,0.35)",
          transform: `scale(${escala}) rotate(${giro}deg)`,
          filter: brillo,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

// Entrada de cada escena (menos la primera): se alternan 4 estilos, y cada video empieza la rotación en uno distinto
const Transicion: React.FC<{ indice: number; children: React.ReactNode }> = ({ indice, children }) => {
  const frame = useCurrentFrame();
  const ap = useApariencia();
  // "golpe" de cámara: al entrar cada escena late un poco y se asienta (también en la primera)
  const golpe = 1 + 0.045 * Math.exp(-frame / 6) * Math.cos(frame * 0.9);
  if (indice === 0) return <AbsoluteFill style={{ transform: `scale(${golpe})` }}>{children}</AbsoluteFill>;
  const p = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const estilo = (indice + ap.transiciones) % 6;
  const transform =
    estilo === 0
      ? `scale(${1.3 - 0.3 * p})` // zoom de golpe
      : estilo === 1
        ? `translateX(${(1 - p) * 100}%) rotate(${(1 - p) * 4}deg)` // barrido lateral
        : estilo === 2
          ? `scale(${1.12 - 0.12 * p})` // destello
          : estilo === 3
            ? `translateY(${(p - 1) * 100}%)` // cortina desde arriba
            : estilo === 4
              ? `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -14}deg)` // giro y zoom desde dentro
              : `translateY(${(1 - p) * 100}%) scale(${1.1 - 0.1 * p})`; // sube desde abajo
  const destello = estilo === 2 ? interpolate(frame, [0, 7], [0.85, 0], { extrapolateRight: "clamp" }) : 0;
  // desenfoque de movimiento mientras la escena entra
  const desenfoque = (1 - p) * 14;
  return (
    <AbsoluteFill style={{ transform: `${transform} scale(${golpe})`, filter: desenfoque > 0.3 ? `blur(${desenfoque}px)` : undefined }}>
      {children}
      {destello > 0 ? <AbsoluteFill style={{ backgroundColor: estilo === 2 && indice % 2 ? ap.acento : "#fff", opacity: destello }} /> : null}
    </AbsoluteFill>
  );
};

// Viñeta oscura en los bordes + destello de luz que cruza despacio: da aspecto de cine
const Cine: React.FC = () => {
  const frame = useCurrentFrame();
  const barrido = ((frame % 150) / 150) * 2.6 - 0.8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${barrido * 100 - 12}%, rgba(255,255,255,0.10) ${barrido * 100}%, transparent ${barrido * 100 + 12}%)`,
          mixBlendMode: "overlay",
        }}
      />
    </AbsoluteFill>
  );
};

// Barra de progreso arriba: muestra que el video es corto y anima a verlo completo
const BarraProgreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const ap = useApariencia();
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
          background: `linear-gradient(90deg, ${ap.acento}, ${ap.acento2})`,
          borderRadius: "0 7px 7px 0",
        }}
      />
    </AbsoluteFill>
  );
};

export const VideoAuto: React.FC<PropsVideo> = ({ guion, audio, palabras, cortes, duracion, estilo, apariencia, imagenes }) => {
  const total = Math.round(duracion * FPS_AUTO);
  const Escena = estilo === "dinero" ? EscenaDinero : estilo === "garabato" ? EscenaGarabato : estilo === "2d" ? Escena2D : EscenaAuto; // "ia" y "3d": las escenas sin imagen usan el dibujo 3D
  return (
    <AparienciaCtx.Provider value={apariencia ?? null}>
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {guion.escenas.map((escena, i) => {
        const desde = Math.round(cortes[i] * FPS_AUTO);
        const hasta = i + 1 < cortes.length ? Math.round(cortes[i + 1] * FPS_AUTO) : total;
        return (
          <Sequence key={i} from={desde} durationInFrames={Math.max(1, hasta - desde)} name={`${i + 1}-${escena.tipo}`}>
            {i > 0 ? <Html5Audio src={staticFile("sfx/whoosh.mp3")} volume={0.35} /> : null}
            <DuracionEscena.Provider value={Math.max(1, hasta - desde)}>
              <Transicion indice={i}>
                {i === 0 && escena.tipo === "gancho" && estilo !== "dinero" && !(estilo === "ia" && imagenes?.[i]) && !escena.dibujo ? (
                  <Gancho escena={escena} titulo={guion.titulo} />
                ) : escena.dibujo ? (
                  <EscenaGarabato escena={escena} primera={i === 0} indice={i} />
                ) : estilo === "ia" && imagenes?.[i] ? (
                  <EscenaIA escena={escena} imagen={imagenes[i]!} primera={i === 0} indice={i} />
                ) : (
                  <Escena escena={escena} primera={i === 0} indice={i} />
                )}
              </Transicion>
            </DuracionEscena.Provider>
          </Sequence>
        );
      })}
      <Cine />
      <BarraProgreso total={total} />
      <Subtitulos palabras={palabras} />
      {audio ? <Html5Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
    </AparienciaCtx.Provider>
  );
};

export const calcularMetadatos: CalculateMetadataFunction<PropsVideo> = ({ props }) => ({
  durationInFrames: Math.max(30, Math.round(props.duracion * FPS_AUTO)),
});
