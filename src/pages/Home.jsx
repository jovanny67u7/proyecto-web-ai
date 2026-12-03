import React from 'react';
import Hero from '../components/home/Hero';
import AntesDespues from '../components/home/AntesDespues';
import Industrias from '../components/home/Industrias';
import Servicios from '../components/home/Servicios';
import Proceso from '../components/home/Proceso';
import Casos from '../components/home/Casos';
import Pruebalo from '../components/home/Pruebalo';
import Preguntas from '../components/sitio/Preguntas';
import Contacto from '../components/home/Contacto';
import '../components/home/secciones.css';

export default function Home() {
  return (
    <>
      <Hero />
      <AntesDespues />
      <Industrias />
      <Servicios />
      <Proceso />
      <Casos />
      <Pruebalo />
      <Preguntas />
      <Contacto />
    </>
  );
}
