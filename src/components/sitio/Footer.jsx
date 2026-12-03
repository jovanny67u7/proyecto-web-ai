import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTiktok } from 'react-icons/fa';
import { CATEGORIAS, CONTACTO, FOOTER, NAV, urlCategoria, urlWhatsappVentas } from '../../content/home';
import useSesion from '../../utils/useSesion';
import './footer.css';

export default function Footer() {
  const { pathname } = useLocation();
  const sesion = useSesion();
  if (pathname === '/dashboard') return null;

  return (
    <>
      <div className="footer-linea" aria-hidden="true" />
      <footer className="footer">
        <div className="container">
          <div className="footer-arriba">
            <img className="footer-logo" src="/img/logo-blanco.png" alt="asídesimple AI" width="722" height="313" loading="lazy" />
            <div className="footer-columnas">
              <nav aria-label="Servicios">
                <h2 className="footer-titulo">Servicios</h2>
                {CATEGORIAS.map((c) => <Link key={c.slug} to={urlCategoria(c.slug)}>{c.nombre}</Link>)}
                {NAV.serviciosExtra.map((e) => <Link key={e.href} to={e.href}>{e.texto}</Link>)}
              </nav>
              <nav aria-label="Sitio">
                <h2 className="footer-titulo">Sitio</h2>
                {FOOTER.sitio.map((e) => <Link key={e.href} to={e.href}>{e.texto}</Link>)}
              </nav>
              <nav aria-label="Cuenta">
                <h2 className="footer-titulo">Cuenta</h2>
                {sesion ? (
                  <>
                    <Link to="/dashboard">{NAV.miCuenta}</Link>
                    {sesion.tienePanel && <Link to="/dashboard#panel">{NAV.panel}</Link>}
                  </>
                ) : (
                  <>
                    <Link to="/login">{NAV.iniciarSesion}</Link>
                    <Link to="/login?modo=registro">{NAV.crearCuenta}</Link>
                  </>
                )}
              </nav>
              <div>
                <h2 className="footer-titulo">Contacto</h2>
                <a href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">WhatsApp {CONTACTO.whatsappVentasTexto}</a>
                <a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>
                <span>{CONTACTO.horario}</span>
                <div className="footer-redes">
                  <a href={CONTACTO.redes.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook de Más Simple"><FaFacebookF size={15} /></a>
                  <a href={CONTACTO.redes.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Más Simple"><FaInstagram size={16} /></a>
                  <a href={CONTACTO.redes.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok de Más Simple"><FaTiktok size={15} /></a>
                </div>
              </div>
              <nav aria-label="Legal">
                <h2 className="footer-titulo">Legal</h2>
                {FOOTER.legal.map((e) => <Link key={e.href} to={e.href}>{e.texto}</Link>)}
              </nav>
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
