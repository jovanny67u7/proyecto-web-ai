import React, { useRef, useState } from 'react';
import { INDUSTRIAS } from '../../content/home';

const ETIQUETAS = [
  ['contesta', 'Qué contesta'],
  ['registra', 'Qué registra'],
  ['humano', 'Cuándo te lo pasa a ti'],
];

export default function Industrias() {
  const [activa, setActiva] = useState(0);
  const pestañas = useRef([]);
  const industria = INDUSTRIAS.lista[activa];

  const conTeclado = (e) => {
    const total = INDUSTRIAS.lista.length;
    let siguiente = null;
    if (e.key === 'ArrowRight') siguiente = (activa + 1) % total;
    if (e.key === 'ArrowLeft') siguiente = (activa - 1 + total) % total;
    if (e.key === 'Home') siguiente = 0;
    if (e.key === 'End') siguiente = total - 1;
    if (siguiente === null) return;
    e.preventDefault();
    setActiva(siguiente);
    pestañas.current[siguiente]?.focus();
  };

  return (
    <section className="seccion seccion-noche industrias" id="industrias" aria-labelledby="titulo-industrias">
      <div className="container">
        <h2 id="titulo-industrias" className="seccion-titulo">{INDUSTRIAS.titulo}</h2>
        <p className="lead">{INDUSTRIAS.intro}</p>

        <div className="ind-pestanas" role="tablist" aria-label="Industrias">
          {INDUSTRIAS.lista.map((ind, i) => (
            <button
              key={ind.id}
              ref={(el) => { pestañas.current[i] = el; }}
              type="button"
              role="tab"
              id={`pestana-${ind.id}`}
              aria-selected={i === activa}
              aria-controls={`panel-${ind.id}`}
              tabIndex={i === activa ? 0 : -1}
              onClick={() => setActiva(i)}
              onKeyDown={conTeclado}
            >
              {ind.nombre}
            </button>
          ))}
        </div>

        <div className="ind-panel" role="tabpanel" id={`panel-${industria.id}`} aria-labelledby={`pestana-${industria.id}`} key={industria.id}>
          <ol className="ind-flujo" aria-label={`Flujo de ${industria.nombre}`}>
            {industria.flujo.map((paso, i) => (
              <li key={paso} className="ind-nodo" style={{ '--i': i }}>
                <span className="ind-nodo-num mono">{i + 1}</span>
                <span className="ind-nodo-texto mono">{paso}</span>
              </li>
            ))}
          </ol>

          <dl className="ind-detalle">
            {ETIQUETAS.map(([clave, etiqueta]) => (
              <div key={clave}>
                <dt>{etiqueta}</dt>
                <dd>{industria[clave]}</dd>
              </div>
            ))}
          </dl>
          <p className="ind-dato">{industria.dato}</p>
        </div>
      </div>
    </section>
  );
}
