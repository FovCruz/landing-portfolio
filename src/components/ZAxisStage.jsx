import React, { useRef } from 'react';
import useZAxisScroll from '../hooks/useZAxisScroll';

/**
 * Contenedor del motor Z-Axis. Solo envuelve el contenido de las secciones.
 *
 * IMPORTANTE: un ancestro con `transform` o `perspective` convierte `position: fixed` de sus
 * descendientes en relativo a ese ancestro. Por eso el header, la barra flotante y los modales
 * (portal a <body>) viven FUERA de este contenedor (ver App.js). La perspectiva se aplica por
 * sección con la función `perspective()` del transform y `transform-origin` en el punto que mira
 * el usuario, así la proyección es simétrica en cualquier punto del documento (una `perspective`
 * única en un contenedor de miles de px deformaría las secciones lejos de su centro).
 */
const ZAxisStage = ({ as: Tag = 'main', children, className = '', ...props }) => {
  const stageRef = useRef(null);
  useZAxisScroll(stageRef);

  return (
    <Tag ref={stageRef} className={`z-stage ${className}`} {...props}>
      {children}
    </Tag>
  );
};

export default ZAxisStage;
