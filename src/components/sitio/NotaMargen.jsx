import React from 'react';

// Anotación de libreta con una flecha a mano alzada hacia la izquierda o la derecha.
export default function NotaMargen({ children, hacia = 'izquierda', className = '', style }) {
  const flecha = hacia === 'abajo' ? (
    <svg width="18" height="26" viewBox="0 0 18 26" aria-hidden="true">
      <path d="M4 1c6 5 8 12 7 22m0 0-4-4m4 4 4-4.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ) : (
    <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">
      {hacia === 'izquierda' ? (
        <path d="M25 6.5c-6-1.5-13-1.8-22-.5m0 0 4.5-4M3 6l4.5 4.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      ) : (
        <path d="M1 6.5c6-1.5 13-1.8 22-.5m0 0-4.5-4M23 6l-4.5 4.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      )}
    </svg>
  );
  return (
    <span className={`nota-margen ${className}`} style={style}>
      {hacia === 'izquierda' && flecha}
      {children}
      {(hacia === 'derecha' || hacia === 'abajo') && flecha}
    </span>
  );
}
