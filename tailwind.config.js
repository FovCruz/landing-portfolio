/** @type {import('tailwindcss').Config} */
// Los colores se resuelven desde variables CSS (src/styles/globales.css) para que
// el tema claro/oscuro cambie con la clase `dark` en <html> sin duplicar utilidades.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: token('canvas'),
        surface: token('surface'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        // Primario #ffddcc (oscuro) / bronce calibrado (claro)
        accent: token('accent'),
        // Dorado metálico y champagne
        gold: token('gold'),
        champagne: token('champagne'),
        // Texto sobre relleno de acento (hover de botones)
        'on-accent': token('on-accent'),
        success: token('success'),
        // Alias heredados (modales y visor de CV)
        'surface-2': token('surface-2'),
        'accent-ink': token('accent'),
        'accent-2': token('gold'),
      },
      fontFamily: {
        sans: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontWeight: {
        // Jerarquía por tamaño, tracking y color; nada más grueso que 500.
        semibold: '500',
        bold: '500',
      },
      boxShadow: {
        glow: '0 0 0 1px rgb(var(--accent) / 0.35), 0 12px 40px -18px rgb(var(--accent) / 0.45)',
      },
      keyframes: {
        marquee: { to: { transform: 'translate3d(-50%, 0, 0)' } },
      },
      animation: {
        marquee: 'marquee var(--marquee-duration, 48s) linear infinite',
      },
    },
  },
  plugins: [],
};
