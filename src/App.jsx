import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Chatbot from './Chatbot';
import ScrollToTop from './components/ScrollToTop';
import BotonFlotante from './components/sitio/BotonFlotante';
import Nav from './components/sitio/Nav';
import Footer from './components/sitio/Footer';

import Home from './pages/Home';
import Productos from './pages/Productos';
import Nosotros from './pages/Nosotros';
import Clientes from './pages/Clientes';
import Opiniones from './pages/Opiniones';
import Terminos from './pages/Terminos';
import Privacidad from './pages/Privacidad';
import Styleguide from './pages/Styleguide';

// Autenticación y autorización (RBAC)
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <a className="saltar-contenido" href="#contenido">Saltar al contenido</a>
      <Nav />

      <main id="contenido" className="principal">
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
      </main>

      <Footer />
      <Chatbot />
      <BotonFlotante />
    </Router>
  );
}

export default App;
