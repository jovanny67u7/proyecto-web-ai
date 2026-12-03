import React from 'react';
import { CIERRE, CONTACTO, urlMapa, urlWhatsappVentas } from '../../content/home';

export default function Contacto() {
  return (
    <section className="seccion contacto" id="contacto" aria-labelledby="titulo-contacto">
      <div className="container">
        <h2 id="titulo-contacto" className="contacto-titulo">{CIERRE.titulo}</h2>
        <p className="lead">{CIERRE.texto}</p>
        <div className="contacto-acciones">
          <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{CIERRE.whatsapp}</a>
          <a className="btn-secondary" href={`mailto:${CONTACTO.correo}`}>{CIERRE.correo}</a>
        </div>
        <dl className="contacto-datos">
          <div><dt>WhatsApp</dt><dd>{CONTACTO.whatsappVentasTexto}</dd></div>
          <div><dt>Correo</dt><dd>{CONTACTO.correo}</dd></div>
          <div><dt>Horario</dt><dd>{CONTACTO.horario}</dd></div>
          <div>
            <dt>Oficina</dt>
            <dd>
              {CONTACTO.direccion}
              <br />
              <a className="enlace" href={urlMapa()} target="_blank" rel="noopener noreferrer">{CIERRE.abrirMapa}</a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
