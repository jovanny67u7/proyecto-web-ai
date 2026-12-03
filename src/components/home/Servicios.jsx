import React from 'react';
import { Link } from 'react-router-dom';
import { SERVICIOS } from '../../content/home';
import GraficaLeads from './GraficaLeads';

const LEADS = [
  ['Andrea M.', 'Anuncio de Facebook', 'Nuevo'],
  ['Carlos T.', 'Instagram', 'Contactado'],
  ['Sofía R.', 'Recomendación', 'Cerrado'],
  ['Luis P.', 'Google', 'Contactado'],
];

function MiniChat() {
  return (
    <div className="mini-chat" aria-hidden="true">
      <div className="mini-chat-cabecera">
        <span className="telefono-avatar">D</span>
        <span><strong>Dental Arboledas</strong><small>ejemplo</small></span>
      </div>
      <div className="mini-chat-cuerpo">
        <div className="burbuja burbuja-cliente">Hola, ¿atienden los sábados?</div>
        <div className="burbuja burbuja-bot">¡Hola! Sí, los sábados de 9:00 a 2:00. ¿Quieres que te aparte una cita?</div>
        <div className="burbuja burbuja-cliente">Sí, pero mejor entre semana. ¿Tienen el jueves en la tarde?</div>
        <div className="burbuja burbuja-bot">Tengo el jueves a las 4:00 o a las 5:30. ¿Cuál te aparto?</div>
        <div className="mini-chat-botones">
          <span>Jueves 4:00</span>
          <span>Jueves 5:30</span>
          <span>Hablar con alguien</span>
        </div>
      </div>
    </div>
  );
}

function MiniCrm() {
  return (
    <table className="mini-crm" aria-label="Ejemplo de lista de prospectos">
      <thead>
        <tr><th>Nombre</th><th>Llegó por</th><th>Estado</th></tr>
      </thead>
      <tbody>
        {LEADS.map(([nombre, origen, estado]) => (
          <tr key={nombre}>
            <td>{nombre}</td>
            <td>{origen}</td>
            <td><span className={`estado estado-${estado.toLowerCase()}`}>{estado}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const VISUALES = { bots: MiniChat, crm: MiniCrm, automatizaciones: GraficaLeads };

export default function Servicios() {
  return (
    <section className="seccion servicios" aria-labelledby="titulo-servicios">
      <div className="container">
        <h2 id="titulo-servicios" className="seccion-titulo">{SERVICIOS.titulo}</h2>
        <div className="bento">
          {SERVICIOS.bloques.map((b) => {
            const Visual = VISUALES[b.id];
            return (
              <article key={b.id} className={`bento-bloque bento-${b.id}`}>
                <div className="bento-texto">
                  <h3>{b.titulo}</h3>
                  <p className="texto-2">{b.texto}</p>
                  <Link className="enlace" to={b.enlace.href}>{b.enlace.texto}</Link>
                </div>
                <div className="bento-visual"><Visual /></div>
              </article>
            );
          })}
        </div>
        <p className="servicios-catalogo">
          <Link className="enlace" to={SERVICIOS.catalogo.href}>{SERVICIOS.catalogo.texto}</Link>
        </p>
      </div>
    </section>
  );
}
