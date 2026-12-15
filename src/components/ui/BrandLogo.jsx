import React, { useId } from 'react';

/**
 * Símbolo `</>` animado en SVG (reemplaza el GIF externo).
 *
 * Reproduce el ciclo del logo original (2,4 s en loop):
 *   1. `< >` en reposo.
 *   2. Cada chevrón da un giro completo sobre su propio centro (en sentidos opuestos).
 *   3. La barra `/` crece desde el centro, se mantiene y vuelve a encogerse.
 *
 * Trazo con gradiente dorado metálico (oscuro: #fff1e6 → #ffddcc → #e6c79c → #b8892e; claro: bronce
 * calibrado para contraste sobre marfil, ver --logo-* en globales.css) y un reflejo que recorre el
 * símbolo. Con `prefers-reduced-motion` queda estático como `</>`.
 */
const BrandLogo = ({ className = 'h-10 w-10', title }) => {
  const uid = useId().replace(/:/g, '');
  const gold = `bl-gold-${uid}`;
  const shine = `bl-shine-${uid}`;

  return (
    <svg
      viewBox="0 0 40 40"
      className={`brand-logo ${className}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      aria-label={title}
      focusable="false"
    >
      <defs>
        <linearGradient id={gold} x1="4" y1="6" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--logo-1)' }} />
          <stop offset="0.38" style={{ stopColor: 'var(--logo-2)' }} />
          <stop offset="0.72" style={{ stopColor: 'var(--logo-3)' }} />
          <stop offset="1" style={{ stopColor: 'var(--logo-4)' }} />
        </linearGradient>
        <linearGradient id={shine} x1="-40" y1="0" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
          <animateTransform
            className="brand-logo__shine"
            attributeName="gradientTransform"
            type="translate"
            values="0 0; 0 0; 80 0"
            keyTimes="0; 0.55; 1"
            dur="4.2s"
            repeatCount="indefinite"
          />
        </linearGradient>
      </defs>

      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.2">
        <g stroke={`url(#${gold})`}>
          <path className="brand-logo__left" d="M13.5 11 L5 20 L13.5 29" />
          <path className="brand-logo__slash" d="M23.2 8 L16.8 32" />
          <path className="brand-logo__right" d="M26.5 11 L35 20 L26.5 29" />
        </g>
        {/* Reflejo metálico que recorre el trazo */}
        <g stroke={`url(#${shine})`} strokeWidth="2" style={{ opacity: 'var(--logo-shine)' }}>
          <path className="brand-logo__left" d="M13.5 11 L5 20 L13.5 29" />
          <path className="brand-logo__slash" d="M23.2 8 L16.8 32" />
          <path className="brand-logo__right" d="M26.5 11 L35 20 L26.5 29" />
        </g>
      </g>
    </svg>
  );
};

export default BrandLogo;
