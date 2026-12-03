import React, { useCallback, useEffect, useState } from 'react';
import { API_URL } from '../utils/authApi';
import { NAV, urlWhatsappVentas } from '../content/home';
import './paginas.css';
import PaginaInterna from '../components/sitio/PaginaInterna';
import useMeta from '../utils/useMeta';

function ClienteItem({ cliente }) {
  const contenido = cliente.logoUrl ? (
    <img src={`${API_URL}${cliente.logoUrl}`} alt={cliente.nombreEmpresa} loading="lazy" />
  ) : (
    <span className="cliente-nombre">{cliente.nombreEmpresa}</span>
  );
  return cliente.websiteUrl ? (
    <a className="cliente" href={cliente.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={`Sitio de ${cliente.nombreEmpresa}`}>{contenido}</a>
  ) : (
    <div className="cliente">{contenido}</div>
  );
}

export default function Clientes() {
  useMeta('Clientes', 'Negocios con los que ha trabajado asídesimple.');
  const [clientes, setClientes] = useState([]);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | error

  const cargar = useCallback(() => {
    setEstado('cargando');
    fetch(`${API_URL}/api/clientes`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((datos) => { setClientes(Array.isArray(datos) ? datos : []); setEstado('listo'); })
      .catch(() => setEstado('error'));
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  return (
    <PaginaInterna
      migas="Clientes"
      etiqueta="Clientes"
      titulo="Negocios con los que hemos trabajado"
      subtitulo="Restaurantes, consultorios, inmobiliarias y eventos en México que ya usan algo que hicimos."
      relacionadas={['opiniones', 'productos']}
    >
      <section className="seccion">
        <div className="container">

          {estado === 'cargando' && (
            <div className="clientes-rejilla" aria-busy="true" aria-label="Cargando clientes">
              {Array.from({ length: 8 }, (_, i) => <div key={i} className="cliente cliente-esqueleto" />)}
            </div>
          )}

          {estado === 'error' && (
            <div className="pagina-aviso" role="alert">
              <p>No se pudo cargar la lista de clientes. El servidor puede tardar unos segundos en despertar.</p>
              <button type="button" className="btn-secondary" onClick={cargar}>Intentar de nuevo</button>
            </div>
          )}

          {estado === 'listo' && clientes.length === 0 && (
            <div className="pagina-aviso">
              <p>Todavía no publicamos logos de clientes. Pregúntanos por un caso parecido al tuyo.</p>
              <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{NAV.cta}</a>
            </div>
          )}

          {estado === 'listo' && clientes.length > 0 && (
            <div className="clientes-rejilla">
              {clientes.map((c) => <ClienteItem key={c.id} cliente={c} />)}
            </div>
          )}
        </div>
      </section>
    </PaginaInterna>
  );
}
