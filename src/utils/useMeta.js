import { useEffect } from 'react';

const SUFIJO = ' · asídesimple';

// Título y descripción por ruta (SEO básico sin dependencias).
export default function useMeta(titulo, descripcion) {
  useEffect(() => {
    document.title = titulo.includes('asídesimple') ? titulo : titulo + SUFIJO;
    if (descripcion) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = descripcion;
    }
  }, [titulo, descripcion]);
}
