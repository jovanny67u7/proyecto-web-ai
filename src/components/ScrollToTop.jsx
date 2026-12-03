import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Al cambiar de ruta sube al inicio; si la ruta trae #ancla, baja a esa sección.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    let intentos = 0;
    const buscar = setInterval(() => {
      const destino = document.getElementById(hash.slice(1));
      if (destino || ++intentos > 20) {
        clearInterval(buscar);
        destino?.scrollIntoView({ block: 'start' });
      }
    }, 50);
    return () => clearInterval(buscar);
  }, [pathname, hash]);

  return null;
}
