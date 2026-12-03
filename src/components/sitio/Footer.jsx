import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTiktok } from 'react-icons/fa';
import { CONTACTO, FOOTER, NAV, urlWhatsappVentas } from '../../content/home';
import './footer.css';

export default function Footer() {
  const { pathname } = useLocation();
  if (pathname === '/dashboard') return null;

  return (
    <>
      <div className="footer-linea" aria-hidden="true" />
      <footer className="footer">
        <div className="container">
          <div className="footer-arriba">
            <img className="footer-logo" src="/img/logo-blanco.png" alt="asídesimple AI" width="722" height="313" loading="lazy" />
            <div className="footer-columnas">
              <nav aria-label="Secciones">
                <h2 className="footer-titulo">Secciones</h2>
                {NAV.enlaces.map((e) => <Link key={e.href} to={e.href}>{e.texto}</Link>)}
                <Link to="/productos">Catálogo y cotizaciones</Link>
              </nav>
              <div>
                <h2 className="footer-titulo">Contacto</h2>
                <a href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACTO.whatsappVentasTexto}</a>
                <a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>
                <span>{CONTACTO.horario}</span>
              </div>
              <div>
                <h2 className="footer-titulo">Legal</h2>
                {FOOTER.legal.map((e) => <Link key={e.href} to={e.href}>{e.texto}</Link>)}
                <div className="footer-redes">
                  <a href={CONTACTO.redes.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook de Más Simple"><FaFacebookF size={15} /></a>
                  <a href={CONTACTO.redes.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Más Simple"><FaInstagram size={16} /></a>
                  <a href={CONTACTO.redes.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok de Más Simple"><FaTiktok size={15} /></a>
                </div>
              </div>
            </div>
          </div>
          <div className="footer-abajo">
            <p className="footer-frase">{FOOTER.frase}</p>
            <p className="footer-frase">© {new Date().getFullYear()} asídesimple AI</p>
          </div>
        </div>
      </footer>
    </>
  );
}
