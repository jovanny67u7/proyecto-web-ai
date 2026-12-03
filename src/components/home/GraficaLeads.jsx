import React, { useState } from 'react';

// Datos de ejemplo: no son de ningún cliente.
const SEMANAS = [
  ['Sem 1', 18], ['Sem 2', 24], ['Sem 3', 21], ['Sem 4', 30],
  ['Sem 5', 27], ['Sem 6', 35], ['Sem 7', 33], ['Sem 8', 41],
];
const ALTO = 120;
const ANCHO_BARRA = 20;
const PASO = 36;
const MAX = 45;

export default function GraficaLeads() {
  const [activa, setActiva] = useState(null);
  const ancho = SEMANAS.length * PASO;

  return (
    <figure className="grafica">
      <figcaption className="grafica-titulo">
        <span>Prospectos por semana</span>
        <span className="mono grafica-ejemplo">datos de ejemplo</span>
      </figcaption>
      <div className="grafica-lienzo">
        <svg viewBox={`0 -16 ${ancho} ${ALTO + 38}`} width="100%" role="img" aria-label="Gráfica de barras con datos de ejemplo: los prospectos suben de 18 en la semana 1 a 41 en la semana 8.">
          {[15, 30, 45].map((v) => (
            <line key={v} x1="0" x2={ancho} y1={ALTO - (v / MAX) * ALTO} y2={ALTO - (v / MAX) * ALTO} className="grafica-guia" />
          ))}
          <line x1="0" x2={ancho} y1={ALTO} y2={ALTO} className="grafica-base" />
          {SEMANAS.map(([semana, valor], i) => {
            const h = (valor / MAX) * ALTO;
            const x = i * PASO + (PASO - ANCHO_BARRA) / 2;
            const y = ALTO - h;
            const r = 4;
            return (
              <g
                key={semana}
                tabIndex={0}
                role="img"
                aria-label={`${semana}: ${valor} prospectos`}
                onMouseEnter={() => setActiva(i)}
                onMouseLeave={() => setActiva(null)}
                onFocus={() => setActiva(i)}
                onBlur={() => setActiva(null)}
                className="grafica-marca"
              >
                <rect x={i * PASO} y="0" width={PASO} height={ALTO} fill="transparent" />
                <path
                  d={`M${x} ${ALTO} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + ANCHO_BARRA - r} Q${x + ANCHO_BARRA} ${y} ${x + ANCHO_BARRA} ${y + r} V${ALTO} Z`}
                  className={`grafica-barra${activa === null || activa === i ? '' : ' atenuada'}`}
                />
              </g>
            );
          })}
          <g aria-hidden="true">
            {SEMANAS.map(([semana, valor], i) => {
              const x = i * PASO + PASO / 2;
              return (
                <React.Fragment key={semana}>
                  {i === SEMANAS.length - 1 && (
                    <text x={x} y={ALTO - (valor / MAX) * ALTO - 6} textAnchor="middle" className="grafica-valor">{valor}</text>
                  )}
                  <text x={x} y={ALTO + 16} textAnchor="middle" className="grafica-eje">{i + 1}</text>
                </React.Fragment>
              );
            })}
          </g>
        </svg>
        {activa !== null && (
          <div className="grafica-tooltip" style={{ left: `${((activa * PASO + PASO / 2) / ancho) * 100}%` }} role="status">
            <strong>{SEMANAS[activa][1]}</strong> prospectos · {SEMANAS[activa][0]}
          </div>
        )}
      </div>
      <p className="mono grafica-pie">Semana</p>
    </figure>
  );
}
