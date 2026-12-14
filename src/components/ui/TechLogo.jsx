import React from 'react';

/**
 * Logo oficial (Simple Icons, SVG local en /public/logos/tech) dibujado como máscara y teñido con
 * `currentColor`: todos comparten tamaño y contraste, y cambian de color con el tema y el hover.
 */
const TechLogo = ({ slug, className = 'h-5 w-5', title }) => (
  <span
    className={`tech-logo ${className}`}
    style={{ '--logo': `url(${process.env.PUBLIC_URL}/logos/tech/${slug}.svg)` }}
    role={title ? 'img' : undefined}
    aria-label={title}
    aria-hidden={title ? undefined : 'true'}
  />
);

export default TechLogo;
