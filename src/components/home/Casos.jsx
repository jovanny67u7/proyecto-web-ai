import React from 'react';
import casos from '../../content/cases.json';
import { CASOS, urlWhatsappVentas } from '../../content/home';

function CaseCard({ caso }) {
  return (
    <article className="caso">
      {caso.imagen && <img src={caso.imagen} alt={`Trabajo para ${caso.cliente || caso.industria}`} loading="lazy" />}
      <p className="caso-industria">{caso.industria}{caso.cliente ? ` · ${caso.cliente}` : ''}</p>
      <h3>{caso.reto}</h3>
      <p>{caso.que_hicimos}</p>
      {caso.resultado && <p className="caso-resultado">{caso.resultado}</p>}
      <ul className="caso-herramientas" aria-label="Herramientas">
        {caso.herramientas.map((h) => <li key={h} className="mono">{h}</li>)}
      </ul>
    </article>
  );
}

// Solo se publican los casos que el cliente autorizó (autorizado: true en cases.json).
export default function Casos() {
  const autorizados = casos.filter((c) => c.autorizado === true);

  return (
    <section className="seccion casos" id="casos" aria-labelledby="titulo-casos">
      <div className="container">
        <h2 id="titulo-casos" className="seccion-titulo">{CASOS.titulo}</h2>
        {autorizados.length > 0 ? (
          <div className="casos-lista">
            {autorizados.map((c) => <CaseCard key={`${c.industria}-${c.cliente}`} caso={c} />)}
          </div>
        ) : (
          <div className="casos-vacio">
            <p className="lead">{CASOS.sinCasos}</p>
            <a className="btn-secondary" href={urlWhatsappVentas('Hola, ¿tienen un caso parecido al mío? Mi negocio es: ')} target="_blank" rel="noopener noreferrer">
              {CASOS.sinCasosCta}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
