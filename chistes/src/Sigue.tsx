import React from 'react';
import {Cuerpo, P, TINTA, linea} from './Personajes';

// Don Beto: mayor, lentes y pelo gris. Es el que da frases motivadoras y casi nunca las cumple.
export const DonBeto: React.FC<P> = (p) => (
  <Cuerpo
    {...p} lado={-1} piel="#e8b07e" camisa="#2f6fb0"
    detalle={
      <g>
        <circle cx={-16} cy={-158} r={15} fill="none" stroke={TINTA} strokeWidth={6} />
        <circle cx={16} cy={-158} r={15} fill="none" stroke={TINTA} strokeWidth={6} />
        <path d="M -1 -158 L 1 -158" {...linea} strokeWidth={6} />
      </g>
    }
    adelante={
      <g>
        <path d="M -44 -178 Q -30 -222 14 -214 Q 48 -206 44 -178 Q 0 -190 -44 -178 Z" fill="#b8bec6" stroke={TINTA} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -20 -120 Q 0 -104 20 -120" {...linea} strokeWidth={6} />
      </g>
    }
  />
);

// Mari: joven, con audífonos. Quiere cambiar su vida, pero siempre empieza mañana.
export const Mari: React.FC<P> = (p) => (
  <Cuerpo
    {...p} lado={1} piel="#f5c79a" camisa="#e84393"
    detalle={<path d="M -34 -60 Q 0 -36 34 -60 M -16 -160 L -20 -108 M 16 -160 L 20 -108" {...linea} strokeWidth={6} />}
    adelante={
      <g>
        <path d="M -100 -170 Q -100 -246 0 -246 Q 100 -246 100 -170" fill="none" stroke={TINTA} strokeWidth={14} strokeLinecap="round" />
        <rect x={-116} y={-196} width={34} height={62} rx={12} fill="#38e1ff" stroke={TINTA} strokeWidth={8} />
        <rect x={82} y={-196} width={34} height={62} rx={12} fill="#38e1ff" stroke={TINTA} strokeWidth={8} />
      </g>
    }
  />
);
