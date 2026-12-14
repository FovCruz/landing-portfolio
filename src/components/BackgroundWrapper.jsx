import React from 'react';

/**
 * Fondo fijo atmosférico (no se desplaza con el contenido) + aura que sigue al cursor.
 * Ambos viven fuera del stage 3D; la posición del aura la escribe useAuthorInteractions.
 */
const BackgroundWrapper = ({ children }) => (
  <div className="relative min-h-screen w-full">
    <div className="bg-stage" aria-hidden="true" />
    <div className="cursor-aura" aria-hidden="true" />
    <div className="relative z-10">{children}</div>
  </div>
);

export default BackgroundWrapper;
