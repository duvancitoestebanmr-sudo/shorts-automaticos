import { Block, Building, Cloud, Mat, Tree } from "../three/parts";
import type { Entorno } from "./tipos";

export const CIELOS: Record<Entorno, { sky: string; skyBottom: string; warm: boolean }> = {
  parque: { sky: "#7cc8ff", skyBottom: "#d8f0ff", warm: false },
  calle: { sky: "#8fd3ff", skyBottom: "#e6f6ff", warm: false },
  casa: { sky: "#f7b58a", skyBottom: "#c98a68", warm: true },
  cocina: { sky: "#ffe7c7", skyBottom: "#ffd09a", warm: true },
  espacio: { sky: "#05061a", skyBottom: "#1d1547", warm: false },
  noche: { sky: "#0f1d45", skyBottom: "#3b2e6e", warm: false },
};

const Estrellas: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 90 }).map((_, i) => {
      const a = i * 2.39996;
      const r = 14 + ((i * 37) % 10);
      const y = 2 + ((i * 53) % 18);
      const s = 0.05 + 0.04 * Math.abs(Math.sin(t * 2 + i));
      return (
        <mesh key={i} position={[Math.cos(a) * r, y, -Math.abs(Math.sin(a)) * r - 6]} scale={s}>
          <icosahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      );
    })}
  </>
);

/** Escenario 3D. Los personajes van cerca del origen; x crece hacia la derecha. */
export const Escenario: React.FC<{ entorno: Entorno; t: number }> = ({ entorno, t }) => {
  switch (entorno) {
    case "parque":
    case "noche":
      return (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[60, 32]} />
            <Mat color={entorno === "noche" ? "#2f5d3a" : "#7ccf5a"} />
          </mesh>
          <Tree position={[-4, 0, -5]} scale={1.4} />
          <Tree position={[5, 0, -7]} scale={1.8} />
          <Tree position={[-8, 0, -2]} scale={1.2} />
          <Tree position={[9, 0, -3]} scale={1.3} />
          {entorno === "noche" ? (
            <>
              <Estrellas t={t} />
              <mesh position={[-5, 11, -20]}>
                <icosahedronGeometry args={[1.6, 1]} />
                <meshBasicMaterial color="#fff6c8" />
              </mesh>
            </>
          ) : (
            <>
              <Cloud position={[-3, 8, -12]} scale={1.6} />
              <Cloud position={[6, 9, -14]} scale={1.3} />
            </>
          )}
        </>
      );
    case "calle":
      return (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -0.02, 0]}>
            <planeGeometry args={[80, 60]} />
            <Mat color="#7ccf5a" />
          </mesh>
          <Block size={[80, 0.05, 4]} position={[10, 0, 0.6]} color="#5b5f6b" />
          <Block size={[80, 0.2, 1.6]} position={[10, 0.1, -2.2]} color="#cfc7bb" />
          {Array.from({ length: 16 }).map((_, i) => (
            <Block key={i} size={[1.4, 0.06, 0.18]} position={[-10 + i * 3, 0.03, 1.4]} color="#ffffff" />
          ))}
          {Array.from({ length: 9 }).map((_, i) => (
            <Building
              key={i}
              position={[-10 + i * 4.2, 0, -6]}
              size={[3.2, 4 + ((i * 37) % 5), 3]}
              color={["#f2b880", "#e67a6e", "#8ecae6", "#f6d365", "#b5a1e6"][i % 5]}
            />
          ))}
          <Cloud position={[4, 10, -18]} scale={2} />
        </>
      );
    case "casa":
      return (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[30, 30]} />
            <Mat color="#b07a4a" />
          </mesh>
          <Block size={[20, 9, 0.3]} position={[0, 4.5, -3]} color="#f1d9b5" />
          <Block size={[2.4, 4.4, 0.2]} position={[-2.5, 2.2, -2.8]} color="#6a3f24" />
          <Block size={[2.0, 4.0, 0.1]} position={[-2.5, 2.0, -2.68]} color="#8b5432" />
          <Block size={[2.2, 2.2, 0.1]} position={[2.6, 4.2, -2.8]} color="#ffffff" />
          <mesh position={[2.6, 4.2, -2.72]}>
            <planeGeometry args={[1.9, 1.9]} />
            <meshBasicMaterial color="#9fd8ff" />
          </mesh>
          {/* sofá */}
          <Block size={[3.2, 0.9, 1.2]} position={[3.8, 0.45, -1.8]} color="#3fa7d6" />
          <Block size={[3.2, 1.0, 0.35]} position={[3.8, 1.2, -2.3]} color="#3592bb" />
          <Block size={[2.6, 0.04, 1.4]} position={[-2.5, 0.02, -1.6]} color="#3c8d6a" />
        </>
      );
    case "cocina":
      return (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[40, 40]} />
            <Mat color="#c9a27a" />
          </mesh>
          <Block size={[30, 14, 0.4]} position={[0, 7, -4]} color="#f6e2c4" />
          {Array.from({ length: 6 }).map((_, i) => (
            <Block key={i} size={[1.1, 1.1, 0.05]} position={[-2.75 + i * 1.1, 5, -3.78]} color={i % 2 ? "#ffffff" : "#9fd3e6"} />
          ))}
          <Block size={[10, 1.8, 2]} position={[0, 0.9, -2.8]} color="#7a5a43" />
          <Block size={[10.2, 0.2, 2.2]} position={[0, 1.85, -2.8]} color="#e8e1d6" />
          <mesh position={[2.5, 2.4, -2.8]}>
            <cylinderGeometry args={[0.7, 0.6, 0.9, 14]} />
            <Mat color="#d6453d" />
          </mesh>
        </>
      );
    case "espacio":
      return (
        <>
          <Estrellas t={t} />
          {/* planeta */}
          <mesh position={[-4, 6, -14]} rotation={[0.3, t * 0.2, 0]}>
            <icosahedronGeometry args={[3.2, 1]} />
            <Mat color="#e0794f" />
          </mesh>
          <mesh position={[-4, 6, -14]} rotation={[1.2, 0, 0.3]}>
            <torusGeometry args={[4.6, 0.25, 4, 32]} />
            <Mat color="#f3c98b" />
          </mesh>
          {/* superficie lunar */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[40, 24]} />
            <Mat color="#9b9bab" />
          </mesh>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[-8 + i * 2.6, 0.02, -3 - (i % 3) * 2]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.4, 0.7, 12]} />
              <Mat color="#7d7d8c" />
            </mesh>
          ))}
        </>
      );
  }
};
