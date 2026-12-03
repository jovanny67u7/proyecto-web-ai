import React from 'react';
import Marca from '../sitio/Marca';
import HeroDemo from './HeroDemo';
import { HERO, NAV, urlWhatsappVentas } from '../../content/home';
import './hero.css';

export default function Hero() {
  const [antes, marcado, despues] = HERO.titulo;
  return (
    <section className="hero">
      <div className="container hero-rejilla">
        <div className="hero-texto">
          <p className="hero-ubicacion mono">{HERO.ubicacion}</p>
          <h1>{antes}<Marca inmediata>{marcado}</Marca>{despues}</h1>
          <p className="lead hero-sub">{HERO.subtitulo}</p>
          <div className="hero-acciones">
            <a className="btn-primary" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer">{NAV.cta}</a>
            <a className="enlace" href="#como-funciona">{HERO.ctaSecundario} ↓</a>
          </div>
        </div>
        <HeroDemo />
      </div>
    </section>
  );
}
