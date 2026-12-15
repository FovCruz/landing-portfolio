import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { LuArrowUpRight, LuChevronLeft, LuChevronRight, LuMail, LuPause, LuPlay } from 'react-icons/lu';
import SectionWrapper from './SectionWrapper';
import Icon from './ui/Icon';
import TechLogo from './ui/TechLogo';
import TechTicker from './TechTicker';
import { usePreferences } from '../context/AppContext';
import { logoFor, pick } from '../data/portfolioData';
import { useAsset, useContent } from '../context/ContentContext';
import { AddButton, EditActions, Editable } from './edit/Editable';

/** Rótulos cortos de pestaña (los títulos largos se mantienen en el panel y en el CV). */
const SHORT_TITLES = {
  cloud: { es: 'Cloud & DevOps', en: 'Cloud & DevOps' },
  ai: { es: 'Automatización & IA', en: 'Automation & AI' },
  backend: { es: 'Back-End & Datos', en: 'Back-End & Data' },
  frontend: { es: 'Front-End', en: 'Front-End' },
  itsm: { es: 'Gestión TI & ITSM', en: 'IT Management & ITSM' },
};

/**
 * Logo institucional dentro del disco.
 * - Insignias redondas/cuadradas (p. ej. Acreditta): llenan todo el círculo (object-cover).
 * - Logotipos anchos (wordmarks): se escalan al mayor rectángulo inscrito en el círculo,
 *   así quedan lo más grandes posible sin recortarse.
 */
const InstLogo = ({ src, alt }) => {
  const [ratio, setRatio] = useState(null);
  const square = ratio !== null && ratio > 0.8 && ratio < 1.25;
  // Rectángulo inscrito en un círculo de diámetro 1: ancho = r / sqrt(1 + r²) (r = ancho/alto).
  const r = ratio && ratio >= 1 ? ratio : 1 / (ratio || 1);
  const inscribed = Math.round((r / Math.sqrt(1 + r * r)) * 96);
  const style = square ? undefined : ratio >= 1 ? { width: `${inscribed}%` } : { height: `${inscribed}%` };
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={(e) => setRatio(e.currentTarget.naturalWidth / (e.currentTarget.naturalHeight || 1))}
      style={style}
      className={square ? 'h-full w-full object-cover' : 'h-auto max-h-full w-auto max-w-full object-contain'}
    />
  );
};

const AUTOPLAY_MS = 6500;

/* ------------------------------------------------------------------ */
/* Stack por subárea                                                   */
/* ------------------------------------------------------------------ */
const SkillsTabs = ({ t, lang }) => {
  const { skillAreas } = useContent();
  const [activeKey, setActiveKey] = useState(skillAreas[0]?.key);
  const tabRefs = useRef({});
  const active = skillAreas.find((a) => a.key === activeKey) || skillAreas[0];
  const activeIndex = skillAreas.indexOf(active);
  if (!active) return null;

  // Navegación con flechas entre pestañas (patrón WAI-ARIA tabs)
  const onTabKeyDown = (event, index) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = skillAreas[(index + keys[event.key] + skillAreas.length) % skillAreas.length];
    setActiveKey(next.key);
    tabRefs.current[next.key]?.focus();
  };

  return (
    <>
      <div data-z-item className="-mx-5 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
        <div role="tablist" aria-label={t('skills.areasLabel')} className="grid min-w-[46rem] grid-cols-5 border-b border-line/15 lg:min-w-0">
          {skillAreas.map((area, index) => {
            const isActive = area.key === activeKey;
            return (
              <button
                key={area.key}
                ref={(el) => (tabRefs.current[area.key] = el)}
                role="tab"
                id={`skill-tab-${area.key}`}
                aria-selected={isActive}
                aria-controls={`skill-panel-${area.key}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveKey(area.key)}
                onKeyDown={(e) => onTabKeyDown(e, index)}
                className={`group relative flex flex-col items-center gap-2.5 px-2 pb-4 pt-2 text-center transition-colors duration-300 ${
                  isActive ? 'text-accent' : 'text-muted hover:text-accent'
                }`}
              >
                <Icon name={area.icon} className="h-5 w-5" />
                <span className="text-[0.82rem] font-light leading-tight tracking-wide">{pick(SHORT_TITLES[area.key] || area.title, lang)}</span>
                <span className="font-mono text-[0.6rem] font-light text-muted/80">{String(area.items.length).padStart(2, '0')}</span>
                {isActive && (
                  <motion.span layoutId="skill-tab" className="absolute inset-x-4 -bottom-px h-px bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div data-z-item className="mt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.key}
            role="tabpanel"
            id={`skill-panel-${active.key}`}
            aria-labelledby={`skill-tab-${active.key}`}
            tabIndex={0}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-col items-center text-center">
              <Editable path={['skillAreas', activeIndex, 'title']} as="h3" className="block text-2xl font-extralight text-accent sm:text-[1.75rem]" />
              <Editable
                path={['skillAreas', activeIndex, 'description']}
                as="p"
                multiline
                className="mt-3 block max-w-2xl text-sm font-light leading-relaxed text-muted sm:text-base"
              />
            </div>
            <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {active.items.map((item, itemIndex) => {
                const slug = logoFor(item);
                return (
                  <li
                    // eslint-disable-next-line react/no-array-index-key
                    key={itemIndex}
                    className="spot group relative flex items-center gap-4 rounded-xl border border-line/15 px-4 py-3.5 transition-[border-color] duration-500 hover:border-accent/45"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line/10 bg-canvas text-accent/75 transition-colors duration-500 group-hover:text-accent">
                      {slug ? <TechLogo slug={slug} className="h-[1.4rem] w-[1.4rem]" /> : <Icon name={active.icon} className="h-[1.4rem] w-[1.4rem]" />}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-light leading-snug text-ink/90 transition-colors duration-500 group-hover:text-accent">{pick(item, lang)}</span>
                    <EditActions kind="skill" index={itemIndex} ctx={activeIndex} compact className="shrink-0" />
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 flex justify-center empty:hidden">
              <AddButton kind="skill" ctx={activeIndex} label={t('admin.addSkill')} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Carrusel en loop de formación y certificaciones                     */
/* ------------------------------------------------------------------ */
const CertSlide = ({ ed, contact, asset, t, lang }) => (
  <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-12">
    <div className="mx-auto grid h-32 w-32 shrink-0 place-items-center overflow-hidden rounded-full bg-[#f8f3ec] ring-1 ring-accent/40 ring-offset-4 ring-offset-canvas sm:h-40 sm:w-40">
      <InstLogo key={ed.logo} src={asset(ed.logo)} alt={pick(ed.issuer, lang)} />
    </div>

    <div className="text-center md:text-left">
      <p className="font-mono text-[0.64rem] font-light uppercase tracking-[0.24em] text-champagne">
        {ed.type === 'degree' ? t('skills.degree') : t('skills.cert')}
      </p>
      <h4 className="mt-3 text-xl font-light leading-snug text-accent sm:text-2xl">{pick(ed.title, lang)}</h4>
      <p className="mt-3 text-sm font-light leading-relaxed text-muted sm:text-[0.95rem]">{pick(ed.description, lang)}</p>

      <dl className="mt-6 grid grid-cols-1 gap-3 border-y border-line/15 py-4 text-center sm:grid-cols-3 sm:text-left sm:gap-0 sm:divide-x sm:divide-line/15">
        {[
          ['skills.issuer', pick(ed.institution, lang)],
          ['skills.hours', pick(ed.hours, lang) || '—'],
          ['skills.date', pick(ed.date, lang)],
        ].map(([label, value]) => (
          <div key={label} className="sm:px-4 sm:first:pl-0">
            <dt className="font-mono text-[0.6rem] font-light uppercase tracking-[0.2em] text-muted">{t(label)}</dt>
            <dd className="mt-1 text-[0.82rem] font-light leading-snug text-ink/90">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        {ed.verify ? (
          <a href={ed.verify} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2.5">
            {t('skills.verify')}
            <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        ) : (
          <a
            href={`mailto:${contact.email}?subject=${encodeURIComponent(pick(ed.title, lang))}`}
            className="btn-secondary !py-2.5"
           
          >
            <LuMail className="h-4 w-4" aria-hidden="true" />
            {t('skills.onRequest')}
          </a>
        )}
      </div>
    </div>
  </div>
);

const CertCarousel = ({ t, lang }) => {
  const { education, contact } = useContent();
  const asset = useAsset();
  const total = education.length;
  const [[rawIndex, dir], setState] = useState([0, 1]);
  const index = Math.min(rawIndex, Math.max(0, total - 1));
  const [hovered, setHovered] = useState(false);
  const [paused, setPaused] = useState(false);

  const go = useCallback((step) => setState(([i]) => [(Math.min(i, total - 1) + step + total) % total, step >= 0 ? 1 : -1]), [total]);
  const goTo = (i) => setState(([cur]) => [i, i >= cur ? 1 : -1]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (paused || hovered || reduced || total < 2) return undefined;
    const id = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [index, paused, hovered, go, total]);

  const ed = education[index];
  if (!ed) {
    return (
      <div className="mt-8 flex justify-center empty:hidden">
        <AddButton kind="education" label={t('admin.addCert')} />
      </div>
    );
  }

  return (
    <div
      data-z-item
      className="card spot relative mt-8 px-6 py-10 sm:px-14 sm:py-12"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label={t('skills.educationTitle')}
    >
      <div className="relative overflow-hidden px-1 py-2" aria-live={paused ? 'polite' : 'off'}>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={ed.id}
            custom={dir}
            variants={{
              enter: (d) => ({ opacity: 0, x: d * 40 }),
              center: { opacity: 1, x: 0 },
              exit: (d) => ({ opacity: 0, x: d * -40 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            role="group"
            aria-roledescription="slide"
            aria-label={t('skills.slide', { n: index + 1, total })}
          >
            <CertSlide ed={ed} contact={contact} asset={asset} t={t} lang={lang} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 empty:hidden">
        <EditActions kind="education" index={index} canMove />
        <AddButton kind="education" label={t('admin.addCert')} className="!py-1.5" />
      </div>

      {/* Flechas laterales */}
      <button
        type="button"
        onClick={() => go(-1)}
        className="icon-btn absolute left-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 sm:grid lg:-left-5"
        aria-label={t('a11y.prev')}
      >
        <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        className="icon-btn absolute right-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 sm:grid lg:-right-5"
        aria-label={t('a11y.next')}
      >
        <LuChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Indicadores + pausa */}
      <div className="mt-10 flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} className="icon-btn h-9 w-9 sm:hidden" aria-label={t('a11y.prev')}>
          <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <ol className="flex items-center gap-2">
          {education.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={i === index ? 'true' : undefined}
                aria-label={t('skills.slide', { n: i + 1, total })}
                className="group block py-3"
              >
                <span
                  className={`block h-px transition-all duration-500 ${i === index ? 'w-10 bg-accent' : 'w-5 bg-line/30 group-hover:bg-accent/60'}`}
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="icon-btn h-8 w-8"
          aria-label={paused ? t('a11y.play') : t('a11y.pause')}
          aria-pressed={paused}
        >
          {paused ? <LuPlay className="h-3.5 w-3.5" aria-hidden="true" /> : <LuPause className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => go(1)} className="icon-btn h-9 w-9 sm:hidden" aria-label={t('a11y.next')}>
          <LuChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

const KnowledgeToolsSection = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();

  return (
    <SectionWrapper id="conocimientos" tkey="skills">
      <SkillsTabs t={t} lang={lang} />

      {/* Ticker de tecnologías: cierra el bloque de stack, antes de la formación. */}
      <div className="my-12 py-8 sm:my-16">
        <TechTicker />
      </div>

      <h3 data-z-item className="text-center text-2xl font-extralight text-accent sm:text-3xl">
        {t('skills.educationTitle')}
      </h3>
      <CertCarousel t={t} lang={lang} />
    </SectionWrapper>
  );
};

export default KnowledgeToolsSection;
