// Opiniones de clientes. Solo se muestran las que tienen real: true, es decir,
// las que el cliente autorizó con su nombre y negocio.
//
// Campos: id, nombre, negocio, giro, texto, foto (ruta en /public o null), real.
//
// TODO: reemplazar estos ejemplos por opiniones reales con autorización del cliente.
// Los tres de abajo son textos de relleno del sitio anterior: NO son de clientes reales
// y por eso no se publican.
export const OPINIONES = [
  {
    id: 'relleno-1',
    nombre: 'María F. López',
    negocio: 'TechCorp',
    giro: '',
    texto: 'Nuestras conversiones aumentaron un 40%. La interfaz es intuitiva.',
    foto: null,
    real: false,
  },
  {
    id: 'relleno-2',
    nombre: 'Roberto Sánchez',
    negocio: 'EcoRetail',
    giro: '',
    texto: 'El chatbot nos salvó en temporada alta. Responde el 80% de las dudas.',
    foto: null,
    real: false,
  },
  {
    id: 'relleno-3',
    nombre: 'Elena Gómez',
    negocio: '',
    giro: 'Gerente de operaciones',
    texto: 'Automatizamos todo en dos semanas. Literalmente, fue así de simple.',
    foto: null,
    real: false,
  },
];

export const opinionesPublicadas = () => OPINIONES.filter((o) => o.real === true);
