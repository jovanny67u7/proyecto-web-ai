import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NAV, urlWhatsappVentas } from '../../content/home';
import { obtenerUsuario, limpiarSesion } from '../../utils/authApi';
import Logo from './Logo';
import './nav.css';

function Cuenta({ alNavegar }) {
  const navigate = useNavigate();
  const usuario = obtenerUsuario();
  const sesion = !!localStorage.getItem('token') && !!usuario;

  if (!sesion) {
    return <Link to="/login" className="nav-cuenta" onClick={alNavegar}>{NAV.cuenta}</Link>;
  }
  return (
    <span className="nav-sesion">
      <Link to="/dashboard" className="nav-cuenta" onClick={alNavegar}>Hola, {usuario.nombre.split(' ')[0]}</Link>
      <button type="button" className="nav-cuenta nav-salir" onClick={() => { limpiarSesion(); alNavegar?.(); navigate('/login'); }}>
        Cerrar sesión
      </button>
    </span>
  );
}

export default function Nav() {
  const [conBorde, setConBorde] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { pathname } = useLocation();
  const enPanel = pathname === '/dashboard';

  useEffect(() => {
    const alScroll = () => setConBorde(window.scrollY > 8);
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuAbierto ? 'hidden' : '';
    const alEscape = (e) => e.key === 'Escape' && setMenuAbierto(false);
    window.addEventListener('keydown', alEscape);
    return () => window.removeEventListener('keydown', alEscape);
  }, [menuAbierto]);

  const cerrar = () => setMenuAbierto(false);

  return (
    <header className={`nav${conBorde ? ' nav-borde' : ''}`}>
      <div className="container nav-fila">
        <Link to="/" className="nav-logo" onClick={cerrar} aria-label="asídesimple AI, ir al inicio"><Logo /></Link>

        {!enPanel && (
          <nav className="nav-enlaces" aria-label="Principal">
            {NAV.enlaces.map((e) => <Link key={e.href} to={e.href}>{e.texto}</Link>)}
          </nav>
        )}

        <div className="nav-acciones">
          <span className="nav-solo-escritorio"><Cuenta /></span>
          {!enPanel && (
            <a className="btn-primary nav-cta" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{NAV.cta}</a>
          )}
          {!enPanel && (
            <button
              type="button"
              className="nav-menu-btn"
              aria-expanded={menuAbierto}
              aria-controls="menu-movil"
              aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMenuAbierto((v) => !v)}
            >
              <span /><span />
            </button>
          )}
        </div>
      </div>

      {menuAbierto && (
        <div id="menu-movil" className="nav-movil">
          <nav aria-label="Principal">
            {NAV.enlaces.map((e) => <Link key={e.href} to={e.href} onClick={cerrar}>{e.texto}</Link>)}
          </nav>
          <div className="nav-movil-pie">
            <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer" onClick={cerrar}>{NAV.cta}</a>
            <Cuenta alNavegar={cerrar} />
          </div>
        </div>
      )}
    </header>
  );
}
