import React from 'react';
import { useTranslation } from 'react-i18next';
import { EditableT } from './edit/Editable';

/**
 * Estructura común de sección con encabezado editorial centrado (simetría en todo el sitio).
 * `data-z-section` la registra en el motor Z-Axis y `data-z-item` marca los bloques que se
 * ensamblan con stagger (el encabezado es siempre el primero).
 *
 * `tkey` = prefijo i18n de la sección: usa `${tkey}.eyebrow`, `.title` y `.lead` (editables en modo admin).
 */
const SectionWrapper = ({ id, tkey, children, className = '' }) => {
  const { i18n } = useTranslation();
  const has = (k) => i18n.exists(`${tkey}.${k}`);
  return (
    <section id={id} data-z-section={id} aria-labelledby={`${id}-title`} className={`relative py-24 sm:py-32 ${className}`}>
      <div className="container-page">
        <header data-z-item className="mx-auto mb-14 flex max-w-3xl flex-col items-center text-center sm:mb-16">
          {has('eyebrow') && (
            <p className="eyebrow">
              <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
              <EditableT k={`${tkey}.eyebrow`} />
              <span className="h-px w-8 bg-accent/50" aria-hidden="true" />
            </p>
          )}
          <h2 id={`${id}-title`} className="section-title">
            <EditableT k={`${tkey}.title`} />
          </h2>
          {has('lead') && <EditableT k={`${tkey}.lead`} as="p" multiline className="section-lead mx-auto" />}
        </header>
        {children}
      </div>
    </section>
  );
};

export default SectionWrapper;
