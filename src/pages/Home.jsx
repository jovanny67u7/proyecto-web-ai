import React from 'react';
import Hero from '../components/home/Hero';
import AntesDespues from '../components/home/AntesDespues';
import Industrias from '../components/home/Industrias';
import Servicios from '../components/home/Servicios';
import '../components/home/secciones.css';

export default function Home() {
  return (
    <>
      <Hero />
      <AntesDespues />
      <Industrias />
      <Servicios />
    </>
  );
}
