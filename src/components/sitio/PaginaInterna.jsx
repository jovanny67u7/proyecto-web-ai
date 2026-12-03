import React from 'react';
import { Link } from 'react-router-dom';
import { CTA_PAGINA, NAV, PAGINAS, urlWhatsappVentas } from '../../content/home';
import './pagina-interna.css';

export function Migas({ actual }) {
  return (
    <nav className="migas" aria-label="Ruta de navegación">
      <ol>
        <li><Link to="/">Inicio</Link></li>
        <li aria-current="page">{actual}</li>
      </ol>
    </nav>
  );
}

export function EncabezadoPagina({ etiqueta, titulo, subtitulo, migas, children }) {
  return (
    <header className="pagina-encabezado">
      <div className="container">
        <Migas actual={migas} />
        <p className="mono pagina-etiqueta">{etiqueta}</p>
        <h1>{titulo}</h1>
        {subtitulo && <p className="lead pagina-subtitulo">{subtitulo}</p>}
        {children}
      </div>
    </header>
  );
}

export function BandaCta({ sinCatalogo }) {
  return (
    <section className="banda-cta" aria-labelledby="banda-cta-titulo">
      <div className="container banda-cta-fila">
        <div>
          <h2 id="banda-cta-titulo">{CTA_PAGINA.titulo}</h2>
          <p className="texto-2">{CTA_PAGINA.texto}</p>
        </div>
        <div className="banda-cta-botones">
          <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{NAV.cta}</a>
          {!sinCatalogo && <Link className="btn-secondary" to="/productos">{CTA_PAGINA.catalogo}</Link>}
        </div>
      </div>
    </section>
  );
}

export function Relacionadas({ claves }) {
  return (
    <section className="seccion relacionadas" aria-labelledby="relacionadas-titulo">
      <div className="container">
        <h2 id="relacionadas-titulo" className="relacionadas-titulo">También te puede interesar</h2>
        <ul className="relacionadas-lista">
          {claves.map((k) => {
            const p = PAGINAS[k];
            return (
              <li key={k}>
                <Link to={p.href} className="relacionada">
                  <span className="relacionada-titulo">{p.titulo}</span>
                  <span className="texto-2">{p.texto}</span>
                  <span className="relacionada-ir" aria-hidden="true">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// Estructura común: encabezado, contenido, banda de CTA y dos páginas hermanas.
export default function PaginaInterna({ etiqueta, titulo, subtitulo, migas, relacionadas, sinCatalogo, extraEncabezado, children }) {
  return (
    <>
      <EncabezadoPagina etiqueta={etiqueta} titulo={titulo} subtitulo={subtitulo} migas={migas}>{extraEncabezado}</EncabezadoPagina>
      {children}
      <BandaCta sinCatalogo={sinCatalogo} />
      {relacionadas?.length > 0 && <Relacionadas claves={relacionadas} />}
    </>
  );
}
