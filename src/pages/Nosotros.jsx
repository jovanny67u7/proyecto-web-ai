import React from 'react';
import Preguntas from '../components/sitio/Preguntas';
import { NAV, urlWhatsappVentas } from '../content/home';
import '../components/home/secciones.css';
import './paginas.css';
import useMeta from '../utils/useMeta';
import PaginaInterna from '../components/sitio/PaginaInterna';

const VALORES = [
  ['Te explicamos todo en español claro', 'Sin palabras raras: qué hace, qué no hace y cuánto cuesta.'],
  ['Primero entendemos tu negocio', 'Antes de proponer algo, vemos cómo trabajas hoy y qué te quita tiempo.'],
  ['Lo probamos con tus casos reales', 'Antes de encenderlo, lo ponemos a prueba con las preguntas que te hacen tus clientes.'],
];

export default function Nosotros() {
  useMeta('Nosotros', 'asídesimple es la parte de software de Más Simple, en Querétaro: bots, CRMs y automatizaciones para negocios.');
  return (
    <PaginaInterna
      migas="Nosotros"
      etiqueta="Querétaro, México"
      titulo="Somos la parte de software de Más Simple"
      relacionadas={['clientes', 'comoFunciona']}
    >
      <section className="seccion">
        <div className="container">
          <div className="pagina-columnas">
            <p className="lead">
              asídesimple nació dentro de Más Simple, una agencia de Querétaro. Hacemos bots, CRMs y automatizaciones para negocios que se están quedando sin manos para contestar mensajes y capturar datos.
            </p>
            <p>
              Trabajamos con dueños y equipos chicos: restaurantes, consultorios, inmobiliarias, escuelas y eventos. Nos cuentas qué haces a mano todos los días, te proponemos cómo resolverlo con las herramientas que ya usas y lo dejamos funcionando.
            </p>
          </div>
          {/* TODO: agregar una foto real del equipo cuando la tengamos (no usar imágenes de banco). */}
        </div>
      </section>

      <section className="seccion seccion-alterna">
        <div className="container">
          <h2 className="seccion-titulo">Cómo nos gusta trabajar</h2>
          <ul className="valores">
            {VALORES.map(([titulo, texto]) => (
              <li key={titulo}>
                <h3>{titulo}</h3>
                <p className="texto-2">{texto}</p>
              </li>
            ))}
          </ul>
          <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{NAV.cta}</a>
        </div>
      </section>

      <Preguntas id="preguntas-nosotros" />
    </PaginaInterna>
  );
}
