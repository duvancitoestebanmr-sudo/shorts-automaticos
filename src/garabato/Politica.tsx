// Dibujos garabateados para los videos de política "Explicado fácil". Lienzo 1080 x 1920.
// Personajes genéricos: nunca se dibuja a un político real.
import type { DibujoPolitico } from "../auto/tipos";
import { TINTA, linea } from "./Monitos";
import { Monito } from "./Monitos";
import { PISO_G } from "./Dibujos";

const fino = { ...linea, strokeWidth: 9 };
const vaiven = (t: number, d: number) => Math.sin(t * 3 + d) * 8;
// 0 → 1 a partir del segundo "desde"
const aparece = (t: number, desde: number, dura = 0.35) => Math.max(0, Math.min(1, (t - desde) / dura));

const Rotulo: React.FC<{ x: number; y: number; texto: string; tam?: number; color?: string }> = ({ x, y, texto, tam = 54, color = TINTA }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={tam} fontWeight={800} fontFamily="Arial, sans-serif" fill={color}>
    {texto}
  </text>
);

// Edificio con columnas. (x, y) = centro de la base.
const Capitolio: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-390} y={-36} width={780} height={36} {...fino} fill="#e9e2d0" />
    <rect x={-350} y={-70} width={700} height={34} {...fino} fill="#e9e2d0" />
    {[-290, -174, -58, 58, 174, 290].map((c) => (
      <rect key={c} x={c - 30} y={-360} width={60} height={290} {...fino} fill="#fffdf5" />
    ))}
    <rect x={-345} y={-420} width={690} height={60} {...fino} fill="#f3ecd9" />
    <path d="M -365 -420 L 0 -590 L 365 -420 Z" {...fino} fill="#f3ecd9" />
    <circle cx={0} cy={-482} r={34} {...fino} fill="#ffd23f" />
  </g>
);

const Bandera: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const o = Math.sin(t * 4) * 14;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - 260} {...linea} />
      <path d={`M ${x} ${y - 260} q 80 ${o} 190 0 l 0 66 q -110 ${o} -190 0 Z`} fill="#fcd116" />
      <path d={`M ${x} ${y - 194} q 80 ${o} 190 0 l 0 33 q -110 ${o} -190 0 Z`} fill="#003893" />
      <path d={`M ${x} ${y - 161} q 80 ${o} 190 0 l 0 33 q -110 ${o} -190 0 Z`} fill="#ce1126" />
    </g>
  );
};

const Hoja: React.FC<{ titulo: string; w?: number; h?: number }> = ({ titulo, w = 340, h = 440 }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} {...fino} fill="#ffffff" />
    <Rotulo x={0} y={-h / 2 + 76} texto={titulo} tam={52} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={-w / 2 + 45} y1={-h / 2 + 140 + i * 56} x2={w / 2 - 45 - (i % 2) * 60} y2={-h / 2 + 140 + i * 56} stroke="#9aa3ad" strokeWidth={10} strokeLinecap="round" />
    ))}
  </g>
);

// cabeza y hombros de un congresista de palitos
const Busto: React.FC<{ x: number; y: number; t: number; i: number; color: string }> = ({ x, y, t, i, color }) => (
  <g transform={`translate(${x} ${y + vaiven(t, i)})`}>
    <path d="M -52 70 Q -50 14 0 14 Q 50 14 52 70 Z" {...fino} fill={color} />
    <circle cx={0} cy={-26} r={38} {...fino} fill="#fff" />
    <circle cx={-13} cy={-32} r={6} fill={TINTA} />
    <circle cx={13} cy={-32} r={6} fill={TINTA} />
    <ellipse cx={0} cy={-10} rx={11} ry={3 + 7 * Math.max(0, Math.sin(t * 7 + i * 2))} fill={TINTA} />
  </g>
);

const COLORES = ["#69b7f2", "#ff8fa3", "#8fd47a", "#ffd23f", "#c3a6ff"];

const Congreso: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Capitolio x={540} y={1240} s={1.05} />
    <Bandera x={800} y={PISO_G} t={t} />
    <g transform={`translate(300 ${PISO_G})`}>
      <Monito t={t} accion="esperar" entorno="calle" cara="pensando" />
    </g>
    {[0, 1, 2].map((i) => (
      <text key={i} x={490 + i * 100} y={1520 - aparece(t, 0.4 + i * 0.35) * 60} fontSize={140 * aparece(t, 0.4 + i * 0.35)} fontWeight={800} fill="#e8590c" textAnchor="middle">
        ?
      </text>
    ))}
  </g>
);

const Publicar: React.FC<{ t: number }> = ({ t }) => {
  const k = aparece(t, 0.2, 0.8);
  return (
    <g>
      <Capitolio x={540} y={1010} s={0.75} />
      <g transform={`translate(540 ${1980 - 660 * k}) rotate(${Math.sin(t * 2) * 3})`}>
        <Hoja titulo="PROYECTO" w={420} h={460} />
      </g>
      <g transform={`translate(700 1520) rotate(-14) scale(${aparece(t, 1.3, 0.2)})`}>
        <rect x={-190} y={-55} width={380} height={110} rx={16} fill="#fff" stroke="#ce1126" strokeWidth={12} />
        <Rotulo x={0} y={20} texto="PUBLICADO" color="#ce1126" tam={56} />
      </g>
    </g>
  );
};

const Debate: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Rotulo x={540} y={660} texto="COMISIÓN" />
    {[330, 470, 610, 750].map((x, i) => (
      <Busto key={x} x={x} y={800} t={t} i={i} color={COLORES[i]} />
    ))}
    <rect x={230} y={865} width={620} height={90} rx={18} {...fino} fill="#c98b57" />
    <g opacity={aparece(t, 1.4)}>
      <path d="M 540 990 L 540 1070 M 505 1040 L 540 1075 L 575 1040" {...linea} />
      <Rotulo x={540} y={1380} texto="PLENARIA" />
      {[0, 1, 2].map((fila) =>
        [0, 1, 2, 3, 4, 5].map((i) => (
          <Busto key={`${fila}-${i}`} x={215 + i * 130 + (fila % 2) * 20} y={1470 + fila * 105} t={t} i={i + fila} color={COLORES[(i + fila) % 5]} />
        )),
      )}
    </g>
  </g>
);

const Camaras: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Capitolio x={290} y={1010} s={0.55} />
    <Capitolio x={790} y={1010} s={0.55} />
    <Rotulo x={290} y={1090} texto="SENADO" />
    <Rotulo x={790} y={1090} texto="CÁMARA" />
    {[0, 1, 2, 3].map((i) => {
      const x = i < 2 ? 290 : 790;
      const y = i % 2 === 0 ? 1440 : 1590;
      const k = aparece(t, 0.5 + i * 0.6, 0.25);
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <rect x={-185} y={-60} width={370} height={120} rx={26} {...fino} fill={i < 2 ? "#cfe8ff" : "#d8f5cd"} />
          <Rotulo x={-30} y={20} texto={`DEBATE ${i + 1}`} tam={48} />
          <path d="M 105 0 L 128 24 L 165 -28" {...linea} stroke="#2b8a3e" strokeWidth={16} />
        </g>
      );
    })}
  </g>
);

const Presidente: React.FC<{ t: number }> = ({ t }) => {
  const gira = Math.floor(t / 1.4) % 2; // alterna: sanciona / objeta
  return (
    <g>
      <Bandera x={150} y={1130} t={t} />
      <g transform="translate(540 1230)">
        <Monito t={t} accion="esperar" entorno="calle" cara="pensando" />
        <path d="M -42 -330 L 46 -200" stroke="#fcd116" strokeWidth={34} />
        <path d="M -52 -318 L 36 -188" stroke="#003893" strokeWidth={16} />
        <path d="M -60 -308 L 28 -178" stroke="#ce1126" strokeWidth={16} />
      </g>
      <rect x={160} y={1140} width={760} height={70} rx={16} {...fino} fill="#c98b57" />
      <line x1={220} y1={1210} x2={220} y2={1380} {...linea} />
      <line x1={860} y1={1210} x2={860} y2={1380} {...linea} />
      <Rotulo x={540} y={1195} texto="PRESIDENTE" tam={50} color="#fff" />
      {[
        { x: 300, texto: "SANCIONA", color: "#2b8a3e", marca: "M -45 0 L -10 34 L 52 -40", activo: gira === 0 },
        { x: 780, texto: "OBJETA", color: "#ce1126", marca: "M -40 -40 L 40 40 M 40 -40 L -40 40", activo: gira === 1 },
      ].map((o) => (
        <g key={o.texto} transform={`translate(${o.x} 1530) scale(${o.activo ? 1.15 : 0.9})`} opacity={o.activo ? 1 : 0.45}>
          <circle r={100} {...fino} fill="#fff" />
          <path d={o.marca} {...linea} stroke={o.color} strokeWidth={20} />
          <Rotulo x={0} y={165} texto={o.texto} color={o.color} />
        </g>
      ))}
    </g>
  );
};

const Hundido: React.FC<{ t: number }> = ({ t }) => {
  const baja = aparece(t, 0.3, 2.2) * 300;
  const ola = (y: number) => `M 0 ${y} ${Array.from({ length: 9 }, () => "q 33 -30 66 0 q 33 30 66 0").join(" ")} L 1200 1920 L 0 1920 Z`;
  return (
    <g>
      <g transform="translate(240 760)">
        <circle r={120} {...fino} fill="#fff" />
        <line x1={0} y1={0} x2={0} y2={-80} {...linea} transform={`rotate(${t * 220})`} />
        <line x1={0} y1={0} x2={0} y2={-52} {...linea} transform={`rotate(${t * 30})`} />
      </g>
      <Rotulo x={700} y={790} texto="SE ACABA EL TIEMPO" tam={46} color="#ce1126" />
      <g transform={`translate(540 ${1080 + baja}) rotate(${12 + Math.sin(t * 3) * 6})`}>
        <Hoja titulo="PROYECTO" />
      </g>
      <g transform={`translate(${-66 + Math.sin(t * 1.5) * 40} 0)`}>
        <path d={ola(1330)} fill="#7cc4f5" opacity={0.92} stroke={TINTA} strokeWidth={9} />
      </g>
      <g opacity={aparece(t, 2)}>
        <Rotulo x={540} y={1560} texto="¡SE HUNDE!" tam={96} />
      </g>
    </g>
  );
};

const DosCamaras: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[{ x: 290, nombre: "SENADO", d: 0.3, color: "#cfe8ff" }, { x: 790, nombre: "CÁMARA", d: 1.2, color: "#d8f5cd" }].map((c) => (
      <g key={c.nombre} opacity={aparece(t, c.d)}>
        <Capitolio x={c.x} y={1010} s={0.55} />
        <rect x={c.x - 170} y={1050} width={340} height={90} rx={22} {...fino} fill={c.color} />
        <Rotulo x={c.x} y={1114} texto={c.nombre} />
        {[0, 1, 2].map((i) => (
          <Busto key={i} x={c.x - 110 + i * 110} y={1500} t={t} i={i + c.x} color={COLORES[i]} />
        ))}
        <rect x={c.x - 185} y={1560} width={370} height={70} rx={16} {...fino} fill="#c98b57" />
      </g>
    ))}
  </g>
);

const Ley: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform={`translate(540 840) scale(${0.6 + 0.4 * aparece(t, 0.1, 0.5)}) rotate(${Math.sin(t * 2) * 3})`}>
      <Hoja titulo="LEY" w={430} h={520} />
    </g>
    <Rotulo x={540} y={1420} texto="1" tam={90} color="#e8590c" />
    <Rotulo x={540} y={1500} texto="HACE LAS LEYES" />
    <g transform={`translate(800 1010) rotate(-12) scale(${aparece(t, 1.2, 0.2)})`}>
      <circle r={90} fill="#fff" stroke="#2b8a3e" strokeWidth={12} />
      <path d="M -40 0 L -10 30 L 46 -36" {...linea} stroke="#2b8a3e" strokeWidth={20} />
    </g>
  </g>
);

const Constitucion: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform={`translate(540 840) rotate(${Math.sin(t * 2) * 2})`}>
      <rect x={-230} y={-280} width={460} height={560} rx={24} {...fino} fill="#8c2f39" />
      <line x1={-180} y1={-280} x2={-180} y2={280} {...fino} />
      <Rotulo x={25} y={-140} texto="CONSTITUCIÓN" tam={42} color="#fff" />
      <circle cx={25} cy={40} r={80} {...fino} fill="#ffd23f" />
      <Rotulo x={25} y={220} texto="DE COLOMBIA" tam={34} color="#fff" />
    </g>
    <g transform={`translate(${860 - aparece(t, 0.8, 0.8) * 110} ${1100 - aparece(t, 0.8, 0.8) * 90}) rotate(${40 + Math.sin(t * 9) * 5})`}>
      <rect x={-28} y={-190} width={56} height={260} {...fino} fill="#ffd23f" />
      <path d="M -28 70 L 0 130 L 28 70 Z" {...fino} fill="#fff" />
    </g>
    <Rotulo x={540} y={1420} texto="2" tam={90} color="#e8590c" />
    <Rotulo x={540} y={1500} texto="PUEDE REFORMARLA" />
  </g>
);

const Control: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <g transform="translate(330 1140)">
      <Monito t={t} accion="esperar" entorno="calle" cara="sorpresa" />
    </g>
    <rect x={190} y={980} width={280} height={240} rx={16} {...fino} fill="#c98b57" />
    <Rotulo x={330} y={1110} texto="MINISTRO" tam={42} color="#fff" />
    <g transform={`translate(${720 + Math.sin(t * 2) * 60} ${820 + Math.cos(t * 2) * 40})`}>
      <line x1={80} y1={80} x2={190} y2={210} {...linea} strokeWidth={34} />
      <circle r={120} {...linea} strokeWidth={22} fill="#e3f2ff" fillOpacity={0.6} />
      <Rotulo x={0} y={40} texto="?" tam={120} color="#e8590c" />
    </g>
    <Rotulo x={540} y={1420} texto="3" tam={90} color="#e8590c" />
    <Rotulo x={540} y={1500} texto="CONTROL POLÍTICO" />
  </g>
);

const Votar: React.FC<{ t: number }> = ({ t }) => {
  const cae = (t * 0.8) % 1;
  return (
    <g>
      <g transform={`translate(540 ${620 + cae * 230}) rotate(${(1 - cae) * 14})`}>
        <rect x={-90} y={-110} width={180} height={220} rx={10} {...fino} fill="#fff" />
        <path d="M -40 0 L -10 30 L 46 -36" {...linea} stroke="#2b8a3e" strokeWidth={18} />
      </g>
      <rect x={300} y={880} width={480} height={270} rx={20} {...fino} fill="#69b7f2" />
      <rect x={420} y={862} width={240} height={36} rx={12} fill={TINTA} />
      <Rotulo x={540} y={1045} texto="VOTA" tam={80} color="#fff" />
      <Rotulo x={540} y={1440} texto="CADA 4 AÑOS" tam={90} color="#e8590c" />
    </g>
  );
};

// Dibujo comodín: un emoji grande en un círculo, con una palabra debajo.
const Icono: React.FC<{ t: number; emoji: string; texto: string }> = ({ t, emoji, texto }) => (
  <g>
    <g transform={`translate(540 ${860 + Math.sin(t * 2.4) * 16}) scale(${0.6 + 0.4 * aparece(t, 0, 0.4)})`}>
      <circle r={280} {...fino} fill="#fff3bf" />
      <text y={20} textAnchor="middle" dominantBaseline="central" fontSize={290} transform={`rotate(${Math.sin(t * 1.8) * 5})`}>
        {emoji}
      </text>
    </g>
    <Rotulo x={540} y={1480} texto={texto} tam={texto.length > 12 ? 70 : 90} color="#e8590c" />
  </g>
);

export const Politica: React.FC<{ dibujo: DibujoPolitico; t: number; emoji?: string | null; texto?: string }> = ({ dibujo, t, emoji, texto }) => {
  if (dibujo === "icono") return <Icono t={t} emoji={emoji ?? "🏛️"} texto={texto ?? ""} />;
  const D = { congreso: Congreso, publicar: Publicar, debate: Debate, camaras: Camaras, presidente: Presidente, hundido: Hundido, dosCamaras: DosCamaras, ley: Ley, constitucion: Constitucion, control: Control, votar: Votar }[dibujo];
  return <D t={t} />;
};
