import { Navigate } from 'react-router-dom';

// Los testimonios anteriores no eran de clientes reales, así que no se publican.
// Cuando haya opiniones reales autorizadas (nombre, negocio, foto o logo), esta
// página vuelve a mostrarlas y se agrega al nav. Mientras, manda a los casos.
export default function Opiniones() {
  return <Navigate to="/#casos" replace />;
}
