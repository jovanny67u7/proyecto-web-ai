import React, { useEffect, useRef, useState } from 'react';
import NotaMargen from '../sitio/NotaMargen';
import { HERO } from '../../content/home';

const { demo } = HERO;
const TOTAL_MENSAJES = demo.conversacion.length;
const TOTAL_CELDAS = demo.hoja.nueva.length;

// Línea de tiempo: [mensajes visibles, ¿escribiendo?, celdas llenas]
function construirPasos() {
  const pasos = [];
  let t = 700;
  demo.conversacion.forEach((m, i) => {
    if (m.de === 'bot') {
      pasos.push({ en: t, mensajes: i, escribiendo: true, celdas: 0 });
      t += 1300;
    }
    pasos.push({ en: t, mensajes: i + 1, escribiendo: false, celdas: 0 });
    t += m.de === 'bot' ? 1500 : 1000;
  });
  for (let c = 1; c <= TOTAL_CELDAS; c++) {
    pasos.push({ en: t, mensajes: TOTAL_MENSAJES, escribiendo: false, celdas: c });
    t += 280;
  }
  return { pasos, duracion: t + 5200 };
}

const { pasos, duracion } = construirPasos();
const FINAL = { mensajes: TOTAL_MENSAJES, escribiendo: false, celdas: TOTAL_CELDAS };

export default function HeroDemo() {
  const [estado, setEstado] = useState({ mensajes: 0, escribiendo: false, celdas: 0 });
  const [estatico, setEstatico] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setEstatico(true);
      setEstado(FINAL);
      return undefined;
    }
    let timers = [];
    const correr = () => {
      setEstado({ mensajes: 0, escribiendo: false, celdas: 0 });
      timers = pasos.map((p) => setTimeout(() => setEstado(p), p.en));
      timers.push(setTimeout(correr, duracion));
    };
    correr();
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const chat = chatRef.current;
    if (chat) chat.scrollTo({ top: chat.scrollHeight, behavior: estatico ? 'auto' : 'smooth' });
  }, [estado.mensajes, estado.escribiendo, estatico]);

  const filaVisible = estado.celdas > 0;

  return (
    <div className="hero-demo" aria-label="Ejemplo: un cliente reserva por WhatsApp y la reservación aparece sola en una hoja de cálculo" role="img">
      <div className="telefono" aria-hidden="true">
        <div className="telefono-cabecera">
          <span className="telefono-avatar">{demo.negocio.charAt(3)}</span>
          <span>
            <strong>{demo.negocio}</strong>
            <small>{demo.estado}</small>
          </span>
        </div>
        <div className="telefono-chat" ref={chatRef}>
          <span className="telefono-fecha">Hoy</span>
          {demo.conversacion.slice(0, estado.mensajes).map((m, i) => (
            <div key={i} className={`burbuja burbuja-${m.de}`}>{m.texto}</div>
          ))}
          {estado.escribiendo && (
            <div className="burbuja burbuja-bot burbuja-escribiendo"><i /><i /><i /></div>
          )}
        </div>
        <div className="telefono-barra"><span>Mensaje</span></div>
      </div>

      <NotaMargen className="hero-nota hero-nota-bot">{demo.notaBot}</NotaMargen>

      <div className="hoja" aria-hidden="true">
        <div className="hoja-titulo mono">{demo.hoja.titulo}</div>
        <table className="mono">
          <thead>
            <tr>{demo.hoja.columnas.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {demo.hoja.anteriores.map((fila) => (
              <tr key={fila[0]}>{fila.map((c, i) => <td key={i}>{c}</td>)}</tr>
            ))}
            <tr className={`hoja-nueva${filaVisible ? ' visible' : ''}`}>
              {demo.hoja.nueva.map((c, i) => (
                <td key={i}>{i < estado.celdas ? c : ' '}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <NotaMargen hacia="abajo" className="hero-nota hero-nota-hoja">{demo.notaHoja}</NotaMargen>
    </div>
  );
}
