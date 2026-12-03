import React from 'react';
import Marca from '../components/sitio/Marca';
import NotaMargen from '../components/sitio/NotaMargen';

const COLORES = [
  ['--paper', '#F3EFE6', 'Fondo principal'],
  ['--paper-2', '#E9E3D6', 'Secciones alternas'],
  ['--ink', '#16150F', 'Texto'],
  ['--ink-2', '#5A564C', 'Texto secundario'],
  ['--line', '#D6CFBF', 'Bordes'],
  ['--brand', '#1F6B45', 'Botón principal'],
  ['--highlight', '#FFD84A', 'Marcatextos (solo fondo)'],
  ['--night', '#121410', 'Lienzo de flujos'],
];

// Solo existe en desarrollo (ver App.jsx): sirve para revisar el sistema visual.
export default function Styleguide() {
  return (
    <div className="container" style={{ padding: '3rem var(--gutter) 6rem' }}>
      <p className="mono texto-2">/_styleguide · solo en desarrollo</p>
      <h1 style={{ margin: '1rem 0 1.5rem' }}>Tu WhatsApp ya no se queda <Marca inmediata>en visto</Marca>.</h1>
      <p className="lead">Hacemos bots de WhatsApp, CRMs y automatizaciones para negocios en México. Tú nos cuentas qué te quita tiempo; nosotros lo dejamos funcionando.</p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', margin: '2rem 0 4rem' }}>
        <a className="btn-primary" href="#">Platícanos tu caso</a>
        <a className="btn-secondary" href="#">Botón secundario</a>
        <a className="enlace" href="#">Ve cómo funciona</a>
        <NotaMargen>esto lo hace el bot</NotaMargen>
        <NotaMargen hacia="derecha">y cae sola en tu hoja</NotaMargen>
      </div>

      <h2>Escala tipográfica</h2>
      <div style={{ display: 'grid', gap: '1.25rem', margin: '2rem 0 4rem' }}>
        <h1>H1 · Menos copiar y pegar.</h1>
        <h2>H2 · Así trabajamos contigo</h2>
        <h3>H3 · Bots de WhatsApp, Instagram y Messenger</h3>
        <h4>H4 · Diagnóstico</h4>
        <p>Texto normal en Manrope a 17 px. Contestas lo mismo 40 veces al día y los datos del cliente viven en cinco chats distintos.</p>
        <p className="texto-2">Texto secundario: contraste de 6.4 a 1 sobre el papel.</p>
        <p className="mono">Nombre · Personas · Fecha · Estado: Confirmada</p>
      </div>

      <h2>Color</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', margin: '2rem 0 4rem' }}>
        {COLORES.map(([nombre, hex, uso]) => (
          <div key={nombre} style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--paper-3)' }}>
            <div style={{ height: 72, background: `var(${nombre})` }} />
            <div style={{ padding: '0.75rem 1rem' }}>
              <div className="mono">{nombre} {hex}</div>
              <div className="texto-2" style={{ fontSize: '0.9rem' }}>{uso}</div>
            </div>
          </div>
        ))}
      </div>

      <section className="seccion-noche" style={{ padding: '3rem', borderRadius: 'var(--radius)' }}>
        <h2>Lienzo oscuro</h2>
        <p className="lead" style={{ marginTop: '1rem' }}>La única sección oscura del sitio: el flujo de trabajo por industria.</p>
      </section>
    </div>
  );
}
