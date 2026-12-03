import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { CATEGORIAS, NAV, urlCategoria, urlWhatsappVentas } from '../../content/home';
import { cerrarSesion } from '../../utils/authApi';
import useSesion, { avisarCambioDeSesion } from '../../utils/useSesion';
import Logo from './Logo';
import './nav.css';

// Cierra un desplegable con Esc (regresando el foco a su botón) o con un clic fuera.
function useDesplegable(abierto, cerrar, contenedor, boton) {
  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclado = (e) => {
      if (e.key === 'Escape') { cerrar(); boton.current?.focus(); }
    };
    const alClic = (e) => {
      if (!contenedor.current?.contains(e.target)) cerrar();
    };
    document.addEventListener('keydown', alTeclado);
    document.addEventListener('mousedown', alClic);
    return () => {
      document.removeEventListener('keydown', alTeclado);
      document.removeEventListener('mousedown', alClic);
    };
  }, [abierto, cerrar, contenedor, boton]);
}

function Flecha() {
  return (
    <svg className="nav-flecha" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function MegaMenu({ activo }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const boton = useRef(null);
  const cerrar = useRef(() => setAbierto(false)).current;
  useDesplegable(abierto, cerrar, caja, boton);

  return (
    <div className="nav-servicios" ref={caja}>
      <button
        ref={boton}
        type="button"
        className={`nav-enlace${activo ? ' activo' : ''}`}
        aria-expanded={abierto}
        aria-controls="mega-servicios"
        onClick={() => setAbierto((v) => !v)}
      >
        {NAV.servicios} <Flecha />
      </button>
      <div id="mega-servicios" className="mega" hidden={!abierto}>
        <div className="container mega-fila">
          <ul className="mega-columnas">
            {CATEGORIAS.map((c) => (
              <li key={c.slug}>
                <Link to={urlCategoria(c.slug)} className="mega-item" onClick={cerrar}>
                  <span className="mega-titulo">{c.nombre}</span>
                  <span className="mega-texto">{c.descripcion}</span>
                  <span className="mega-ir">Ver productos →</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mega-extra">
            {NAV.serviciosExtra.map((e) => (
              <Link key={e.href} to={e.href} className="enlace" onClick={cerrar}>{e.texto} →</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuCuenta({ sesion, alSalir }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  const boton = useRef(null);
  const cerrar = useRef(() => setAbierto(false)).current;
  useDesplegable(abierto, cerrar, caja, boton);

  return (
    <div className="nav-cuenta-caja" ref={caja}>
      <button
        ref={boton}
        type="button"
        className="nav-enlace"
        aria-expanded={abierto}
        aria-controls="menu-cuenta"
        onClick={() => setAbierto((v) => !v)}
      >
        Hola, {sesion.usuario.nombre.split(' ')[0]} <Flecha />
      </button>
      <ul id="menu-cuenta" className="nav-cuenta-menu" hidden={!abierto}>
        <li><Link to="/dashboard" onClick={cerrar}>{NAV.miCuenta}</Link></li>
        {sesion.tienePanel && <li><Link to="/dashboard#panel" onClick={cerrar}>{NAV.panel}</Link></li>}
        <li><button type="button" onClick={() => { cerrar(); alSalir(); }}>{NAV.cerrarSesion}</button></li>
      </ul>
    </div>
  );
}

export default function Nav() {
  const [conBorde, setConBorde] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [serviciosMovil, setServiciosMovil] = useState(false);
  const { pathname, hash, search } = useLocation();
  const navigate = useNavigate();
  const sesion = useSesion();
  const botonMenu = useRef(null);
  const serviciosActivo = pathname === '/' && (hash === '#como-funciona' || hash === '#industrias');

  useEffect(() => {
    const alScroll = () => setConBorde(window.scrollY > 8);
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, []);

  useEffect(() => { setMenuAbierto(false); }, [pathname, search, hash]);

  useEffect(() => {
    document.body.style.overflow = menuAbierto ? 'hidden' : '';
    if (!menuAbierto) return undefined;
    const alEscape = (e) => {
      if (e.key === 'Escape') { setMenuAbierto(false); botonMenu.current?.focus(); }
    };
    window.addEventListener('keydown', alEscape);
    return () => window.removeEventListener('keydown', alEscape);
  }, [menuAbierto]);

  const cerrar = () => setMenuAbierto(false);
  const salir = async () => {
    cerrar();
    await cerrarSesion();
    avisarCambioDeSesion();
    navigate('/');
  };
  const claseEnlace = ({ isActive }) => `nav-enlace${isActive ? ' activo' : ''}`;

  return (
    <header className={`nav${conBorde || menuAbierto ? ' nav-borde' : ''}`}>
      <div className="container nav-fila">
        <Link to="/" className="nav-logo" aria-label="asídesimple AI, ir al inicio"><Logo /></Link>

        <nav className="nav-enlaces" aria-label="Principal">
          <MegaMenu activo={serviciosActivo} />
          {NAV.enlaces.map((e) => (
            <NavLink key={e.href} to={e.href} className={claseEnlace}>{e.texto}</NavLink>
          ))}
        </nav>

        <div className="nav-acciones">
          <div className="nav-solo-escritorio">
            {sesion ? (
              <MenuCuenta sesion={sesion} alSalir={salir} />
            ) : (
              <>
                <NavLink to="/login" end className={claseEnlace}>{NAV.iniciarSesion}</NavLink>
                <Link to="/login?modo=registro" className="nav-enlace nav-registro">{NAV.crearCuenta}</Link>
              </>
            )}
          </div>
          <a className="btn-primary nav-cta" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{NAV.cta}</a>
          <button
            ref={botonMenu}
            type="button"
            className="nav-menu-btn"
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuAbierto((v) => !v)}
          >
            <span /><span />
          </button>
        </div>
      </div>

      {menuAbierto && (
        <div id="menu-movil" className="nav-movil">
          <nav aria-label="Principal">
            <button
              type="button"
              className="nav-movil-item nav-movil-acordeon"
              aria-expanded={serviciosMovil}
              aria-controls="servicios-movil"
              onClick={() => setServiciosMovil((v) => !v)}
            >
              {NAV.servicios} <Flecha />
            </button>
            <ul id="servicios-movil" className="nav-movil-sub" hidden={!serviciosMovil}>
              {CATEGORIAS.map((c) => (
                <li key={c.slug}><Link to={urlCategoria(c.slug)} onClick={cerrar}>{c.nombre}</Link></li>
              ))}
              {NAV.serviciosExtra.map((e) => (
                <li key={e.href}><Link to={e.href} onClick={cerrar}>{e.texto} →</Link></li>
              ))}
            </ul>
            {NAV.enlaces.map((e) => (
              <NavLink key={e.href} to={e.href} className={({ isActive }) => `nav-movil-item${isActive ? ' activo' : ''}`} onClick={cerrar}>
                {e.texto}
              </NavLink>
            ))}
          </nav>
          <div className="nav-movil-pie">
            <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer" onClick={cerrar}>{NAV.cta}</a>
            {sesion ? (
              <div className="nav-movil-cuenta">
                <p className="texto-2">Hola, {sesion.usuario.nombre.split(' ')[0]}</p>
                <Link to="/dashboard" className="btn-secondary" onClick={cerrar}>{NAV.miCuenta}</Link>
                {sesion.tienePanel && <Link to="/dashboard#panel" className="btn-secondary" onClick={cerrar}>{NAV.panel}</Link>}
                <button type="button" className="enlace" onClick={salir}>{NAV.cerrarSesion}</button>
              </div>
            ) : (
              <div className="nav-movil-cuenta">
                <Link to="/login" className="btn-secondary" onClick={cerrar}>{NAV.iniciarSesion}</Link>
                <Link to="/login?modo=registro" className="btn-secondary" onClick={cerrar}>{NAV.crearCuenta}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
