import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { urlWhatsappVentas } from '../../content/home';
import './flotante.css';

export const EVENTO_ABRIR_CHAT = 'asidesimple:abrir-chat';

// Un solo botón flotante: WhatsApp de ventas o probar el bot aquí mismo.
export default function BotonFlotante() {
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (!raiz.current?.contains(e.target)) setAbierto(false); };
    const escape = (e) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('keydown', escape); };
  }, [abierto]);

  if (pathname === '/dashboard') return null;

  const probarBot = () => {
    setAbierto(false);
    window.dispatchEvent(new Event(EVENTO_ABRIR_CHAT));
  };

  return (
    <div className="flotante" ref={raiz}>
      {abierto && (
        <div className="flotante-menu" id="menu-flotante">
          <a href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer" onClick={() => setAbierto(false)}>
            <strong>Escríbenos por WhatsApp</strong>
            <span>Te contesta una persona</span>
          </a>
          <button type="button" onClick={probarBot}>
            <strong>Probar el bot aquí</strong>
            <span>Pregúntale lo que quieras</span>
          </button>
        </div>
      )}
      <button
        type="button"
        className="flotante-boton"
        aria-expanded={abierto}
        aria-controls="menu-flotante"
        aria-label={abierto ? 'Cerrar opciones de contacto' : 'Abrir opciones de contacto'}
        onClick={() => setAbierto((v) => !v)}
      >
        {abierto ? <span className="flotante-x" aria-hidden="true">×</span> : <FaWhatsapp size={24} aria-hidden="true" />}
      </button>
    </div>
  );
}
