import React from 'react';
import { useTranslation } from 'react-i18next';
import TechLogo from './ui/TechLogo';
import { useContent } from '../context/ContentContext';

/**
 * Ticker infinito de tecnologías: 7 visibles en desktop, 5 en tablet y 3 en móvil, todos con la
 * misma caja (ancho = contenedor / N vía unidades `cqw`). La pista se duplica y se desplaza −50%.
 * Pausa al pasar el mouse o al enfocar con teclado.
 */
const TechTicker = () => {
  const { t } = useTranslation();
  const { techTicker } = useContent();
  const row = (copy) =>
    techTicker.map(([slug, name]) => (
      <li key={`${copy}-${slug}`} className="ticker__item" aria-hidden={copy > 0 ? 'true' : undefined}>
        <div className="group mx-auto flex w-full flex-col items-center gap-3 px-2 py-1">
          <span className="grid h-14 w-14 place-items-center rounded-full border border-line/10 bg-canvas text-accent/75 transition-[color,border-color] duration-500 group-hover:border-accent/50 group-hover:text-accent">
            <TechLogo slug={slug} className="h-6 w-6" />
          </span>
          <span className="text-center font-mono text-[0.68rem] font-light tracking-[0.12em] text-muted transition-colors duration-500 group-hover:text-accent">
            {name}
          </span>
        </div>
      </li>
    ));

  return (
    <div data-z-item className="w-full">
      <p className="eyebrow mb-7 flex justify-center">
        <span className="h-px w-8 bg-accent/40" aria-hidden="true" />
        {t('ticker.label')}
        <span className="h-px w-8 bg-accent/40" aria-hidden="true" />
      </p>
      <div className="ticker overflow-hidden" role="region" aria-label={t('a11y.techStack')}>
        <ul className="flex w-max animate-marquee" style={{ '--marquee-duration': `${techTicker.length * 3.2}s` }}>
          {row(0)}
          {row(1)}
        </ul>
      </div>
    </div>
  );
};

export default TechTicker;
