import React from 'react';

/**
 * Fondo fijo atmosférico (no se desplaza con el contenido): lienzo oscuro limpio con un brillo
 * radial muy sutil, sin líneas guía ni luz que siga al cursor. Vive fuera del stage 3D.
 */
const BackgroundWrapper = ({ children }) => (
  <div className="relative min-h-screen w-full">
    <div className="bg-stage" aria-hidden="true" />
    <div className="relative z-10">{children}</div>
  </div>
);

export default BackgroundWrapper;
