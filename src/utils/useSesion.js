import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { isTokenValido, limpiarSesion, obtenerUsuario } from './authApi';

export const EVENTO_SESION = 'asidesimple:sesion';

function leer() {
  const token = localStorage.getItem('token');
  const usuario = obtenerUsuario();
  if (!token || !usuario) return null;
  if (!isTokenValido(token)) {
    // El token venció: se limpia para que el nav no diga "Hola" sin sesión real.
    limpiarSesion();
    return null;
  }
  const roles = usuario.roles || [];
  return { usuario, esAdmin: roles.includes('ADMIN'), tienePanel: roles.includes('ADMIN') || roles.includes('EDITOR') };
}

// Sesión vigente. Se vuelve a leer al cambiar de ruta, al volver a la pestaña
// y cuando otra pestaña o el login la modifican.
export default function useSesion() {
  const { pathname } = useLocation();
  const [sesion, setSesion] = useState(leer);

  useEffect(() => { setSesion(leer()); }, [pathname]);

  useEffect(() => {
    const actualizar = () => setSesion(leer());
    window.addEventListener('storage', actualizar);
    window.addEventListener('focus', actualizar);
    window.addEventListener(EVENTO_SESION, actualizar);
    return () => {
      window.removeEventListener('storage', actualizar);
      window.removeEventListener('focus', actualizar);
      window.removeEventListener(EVENTO_SESION, actualizar);
    };
  }, []);

  return sesion;
}

export function avisarCambioDeSesion() {
  window.dispatchEvent(new Event(EVENTO_SESION));
}
