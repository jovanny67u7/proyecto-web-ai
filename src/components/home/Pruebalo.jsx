import React, { useEffect, useRef, useState } from 'react';
import { DEMO, urlWhatsappDemo } from '../../content/home';
import { EVENTO_ABRIR_CHAT } from '../sitio/BotonFlotante';

const INICIAL = [{ autor: 'bot', texto: DEMO.saludo }];

// Demo con respuestas fijas (sin backend), con estilo de WhatsApp.
export default function Pruebalo() {
  const [mensajes, setMensajes] = useState(INICIAL);
  const [usadas, setUsadas] = useState([]);
  const [escribiendo, setEscribiendo] = useState(false);
  const chatRef = useRef(null);
  const pendientes = DEMO.preguntas.filter((p) => !usadas.includes(p.pregunta));

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [mensajes, escribiendo]);

  const elegir = (item) => {
    if (escribiendo) return;
    setMensajes((prev) => [...prev, { autor: 'cliente', texto: item.pregunta }]);
    setUsadas((prev) => [...prev, item.pregunta]);
    setEscribiendo(true);
    setTimeout(() => {
      setEscribiendo(false);
      setMensajes((prev) => [...prev, { autor: 'bot', texto: item.respuesta }]);
    }, 900);
  };

  const reiniciar = () => {
    setMensajes(INICIAL);
    setUsadas([]);
  };

  return (
    <section className="seccion seccion-alterna pruebalo" aria-labelledby="titulo-pruebalo">
      <div className="container pruebalo-rejilla">
        <div>
          <h2 id="titulo-pruebalo" className="seccion-titulo">{DEMO.titulo}</h2>
          <p className="lead">{DEMO.texto}</p>
          <div className="pruebalo-real">
            <a className="btn-secondary" href={urlWhatsappDemo()} target="_blank" rel="noopener noreferrer">{DEMO.probarReal}</a>
            <button type="button" className="enlace pruebalo-aqui" onClick={() => window.dispatchEvent(new Event(EVENTO_ABRIR_CHAT))}>
              o háblale aquí al bot con IA
            </button>
          </div>
        </div>

        <div className="telefono telefono-demo">
          <div className="telefono-cabecera">
            <span className="telefono-avatar" aria-hidden="true">a</span>
            <span><strong>asídesimple</strong><small>bot de ejemplo</small></span>
          </div>
          <div className="telefono-chat" ref={chatRef} aria-live="polite">
            {mensajes.map((m, i) => (
              <div key={i} className={`burbuja burbuja-${m.autor}`}>{m.texto}</div>
            ))}
            {escribiendo && <div className="burbuja burbuja-bot burbuja-escribiendo" aria-label="Escribiendo"><i /><i /><i /></div>}
          </div>
          <div className="pruebalo-chips">
            {pendientes.length > 0 ? (
              pendientes.map((p) => (
                <button key={p.pregunta} type="button" onClick={() => elegir(p)} disabled={escribiendo}>{p.pregunta}</button>
              ))
            ) : (
              <button type="button" onClick={reiniciar}>{DEMO.reiniciar}</button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
