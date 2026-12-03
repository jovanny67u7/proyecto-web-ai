import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Chatbot from './Chatbot';
import ScrollToTop from './components/ScrollToTop';
import BotonFlotante from './components/sitio/BotonFlotante';
import Nav from './components/sitio/Nav';
import Footer from './components/sitio/Footer';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';

// El resto de las páginas se descarga solo cuando se visita.
const Productos = lazy(() => import('./pages/Productos'));
const Nosotros = lazy(() => import('./pages/Nosotros'));
const Clientes = lazy(() => import('./pages/Clientes'));
const Opiniones = lazy(() => import('./pages/Opiniones'));
const Terminos = lazy(() => import('./pages/Terminos'));
const Privacidad = lazy(() => import('./pages/Privacidad'));
const Styleguide = lazy(() => import('./pages/Styleguide'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

function App() {
  return (
    <Router>
      <ScrollToTop />
      <a className="saltar-contenido" href="#contenido">Saltar al contenido</a>
      <Nav />

      <main id="contenido" className="principal">
        <Suspense fallback={<div className="cargando-pagina" aria-busy="true" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/opiniones" element={<Opiniones />} />
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/login" element={<Login />} />
          {import.meta.env.DEV && <Route path="/_styleguide" element={<Styleguide />} />}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
        </Suspense>
      </main>

      <Footer />
      <Chatbot />
      <BotonFlotante />
    </Router>
  );
}

export default App;
