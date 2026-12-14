import React from 'react';

/** Banderas en SVG (iguales en Windows/Mac/Linux; no dependen de los emojis del sistema). */
export const FlagCL = ({ className = 'h-4 w-6' }) => (
  <svg viewBox="0 0 30 20" className={className} aria-hidden="true" focusable="false">
    <rect width="30" height="20" fill="#fff" />
    <rect y="10" width="30" height="10" fill="#D52B1E" />
    <rect width="10" height="10" fill="#0039A6" />
    <polygon fill="#fff" points="5.00,2.40 5.58,4.20 7.47,4.20 5.94,5.31 6.53,7.10 5.00,5.99 3.47,7.10 4.06,5.31 2.53,4.20 4.42,4.20" />
  </svg>
);

export const FlagUK = ({ className = 'h-4 w-6' }) => (
  <svg viewBox="0 0 60 30" className={className} aria-hidden="true" focusable="false">
    <clipPath id="uk-clip-a">
      <path d="M0 0v30h60V0z" />
    </clipPath>
    <clipPath id="uk-clip-b">
      <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
    </clipPath>
    <g clipPath="url(#uk-clip-a)">
      <path d="M0 0v30h60V0z" fill="#012169" />
      <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0l60 30m0-30L0 30" clipPath="url(#uk-clip-b)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </g>
  </svg>
);
