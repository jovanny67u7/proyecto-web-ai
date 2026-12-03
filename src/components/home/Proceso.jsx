import React from 'react';
import { PROCESO, HERRAMIENTAS } from '../../content/home';

const pendiente = (texto) => !texto || texto.startsWith('TODO');

export default function Proceso() {
  return (
    <section className="seccion seccion-alterna proceso" id="proceso" aria-labelledby="titulo-proceso">
      <div className="container">
        <h2 id="titulo-proceso" className="seccion-titulo">{PROCESO.titulo}</h2>
        <ol className="proceso-pasos">
          {PROCESO.pasos.map((p, i) => (
            <li key={p.titulo}>
              <span className="proceso-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.titulo}</h3>
              <p className="texto-2">{p.texto}</p>
            </li>
          ))}
        </ol>
        {!pendiente(PROCESO.cobro) && <p className="proceso-cobro">{PROCESO.cobro}</p>}

        <div className="herramientas" aria-labelledby="titulo-herramientas">
          <h3 id="titulo-herramientas">{HERRAMIENTAS.titulo}</h3>
          <ul>
            {HERRAMIENTAS.lista.map((h) => <li key={h}>{h}</li>)}
          </ul>
          <p className="texto-2">{HERRAMIENTAS.nota}</p>
        </div>
      </div>
    </section>
  );
}
