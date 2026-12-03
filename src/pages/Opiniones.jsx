import React from 'react';
import PaginaInterna from '../components/sitio/PaginaInterna';
import { opinionesPublicadas } from '../content/opiniones';
import { urlWhatsappVentas } from '../content/home';
import useMeta from '../utils/useMeta';
import './paginas.css';

function Opinion({ opinion }) {
  const autor = [opinion.negocio, opinion.giro].filter(Boolean).join(' · ');
  return (
    <li className="opinion">
      <blockquote>
        <p>“{opinion.texto}”</p>
      </blockquote>
      <div className="opinion-autor">
        {opinion.foto && <img src={opinion.foto} alt="" width="44" height="44" loading="lazy" />}
        <div>
          <strong>{opinion.nombre}</strong>
          {autor && <span className="texto-2">{autor}</span>}
        </div>
      </div>
    </li>
  );
}

export default function Opiniones() {
  useMeta('Opiniones', 'Lo que dicen los negocios que ya usan los bots y automatizaciones de asídesimple.');
  const opiniones = opinionesPublicadas();

  return (
    <PaginaInterna
      migas="Opiniones"
      etiqueta="Opiniones"
      titulo="Lo que dicen los negocios que ya lo usan"
      subtitulo="Solo publicamos opiniones de clientes reales, con su permiso."
      relacionadas={['clientes', 'productos']}
    >
      <section className="seccion">
        <div className="container">
          {opiniones.length > 0 ? (
            <ul className="opiniones">
              {opiniones.map((o) => <Opinion key={o.id} opinion={o} />)}
            </ul>
          ) : (
            <div className="pagina-aviso">
              <p>Estamos juntando las opiniones de nuestros clientes. Mientras, pregúntanos por un caso parecido al tuyo y te contamos cómo nos fue.</p>
              <a className="btn-primary" href={urlWhatsappVentas('Hola, ¿me cuentan de un caso parecido al mío? ')} target="_blank" rel="noopener noreferrer">Pregúntanos por un caso</a>
            </div>
          )}
        </div>
      </section>
    </PaginaInterna>
  );
}
