import React from 'react';
import { ANTES_DESPUES } from '../../content/home';

export default function AntesDespues() {
  return (
    <section className="seccion antes-despues" id="como-funciona" aria-labelledby="titulo-antes">
      <div className="container">
        <h2 id="titulo-antes" className="seccion-titulo">{ANTES_DESPUES.titulo}</h2>
        <div className="ad-tabla" role="table" aria-label="Comparación entre hoy y con asídesimple">
          <div className="ad-fila ad-encabezado" role="row">
            <span role="columnheader">{ANTES_DESPUES.antes}</span>
            <span role="columnheader">{ANTES_DESPUES.despues}</span>
          </div>
          {ANTES_DESPUES.filas.map(([antes, despues]) => (
            <div className="ad-fila" role="row" key={antes}>
              <span role="cell" className="ad-antes"><s>{antes}</s></span>
              <span role="cell" className="ad-despues">
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5 7 13l8-9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {despues}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
