import React from 'react';
import { PREGUNTAS_FRECUENTES } from '../../content/faq';
import './preguntas.css';

// Acordeón nativo con <details>: accesible con teclado sin JavaScript.
export default function Preguntas({ titulo = 'Preguntas frecuentes', id = 'preguntas' }) {
  return (
    <section className="seccion preguntas" id={id} aria-labelledby={`titulo-${id}`}>
      <div className="container preguntas-rejilla">
        <h2 id={`titulo-${id}`} className="seccion-titulo">{titulo}</h2>
        <div className="preguntas-lista">
          {PREGUNTAS_FRECUENTES.map((p) => (
            <details key={p.pregunta}>
              <summary>{p.pregunta}</summary>
              <p>{p.respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
