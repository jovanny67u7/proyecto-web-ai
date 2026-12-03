import React, { useEffect, useRef, useState } from 'react';

// Pasa el marcatextos amarillo detrás del texto la primera vez que entra en pantalla.
export default function Marca({ children, inmediata = false }) {
  const ref = useRef(null);
  const [marcada, setMarcada] = useState(false);

  useEffect(() => {
    const nodo = ref.current;
    if (!nodo) return undefined;
    if (inmediata || !('IntersectionObserver' in window)) {
      const t = setTimeout(() => setMarcada(true), 300);
      return () => clearTimeout(t);
    }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setMarcada(true);
        obs.disconnect();
      }
    }, { threshold: 0.8 });
    obs.observe(nodo);
    return () => obs.disconnect();
  }, [inmediata]);

  return <span ref={ref} className={`marca${marcada ? ' marcada' : ''}`}>{children}</span>;
}
