import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { LuArrowUpRight, LuBriefcase, LuCheck, LuChevronDown, LuMapPin } from 'react-icons/lu';
import SectionWrapper from './SectionWrapper';
import { usePreferences } from '../context/AppContext';
import { pick } from '../data/portfolioData';
import { useContent } from '../context/ContentContext';
import { AddButton, EditActions } from './edit/Editable';

const ExperienceDetail = ({ item, index, lang, t }) => (
  <div className="p-5 sm:p-7">
    <EditActions kind="experience" index={index} canMove className="mb-5" />
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <span className="chip">{pick(item.period, lang)}</span>
      <span className="chip inline-flex items-center gap-1">
        <LuMapPin className="h-3 w-3" aria-hidden="true" />
        {pick(item.mode, lang)}
      </span>
      {item.current && <span className="chip border-accent/40 text-accent">{t('experience.current')}</span>}
    </div>

    <h3 className="mt-5 text-xl font-light leading-snug text-accent sm:text-2xl">{pick(item.role, lang)}</h3>
    <p className="mt-2 text-sm font-light text-champagne">
      {pick(item.company, lang)} <span className="text-muted">· {pick(item.org, lang)}</span>
    </p>
    <p className="mt-4 text-sm font-light leading-relaxed text-muted sm:text-base">{pick(item.summary, lang)}</p>

    {item.metrics?.length > 0 && (
      <dl className="mt-6 grid grid-cols-3 divide-x divide-line/15 border-y border-line/15">
        {item.metrics.map((m, i) => (
          // eslint-disable-next-line react/no-array-index-key
          <div key={i} className="px-3 py-4 text-center first:pl-0 last:pr-0">
            <dt className="sr-only">{pick(m.label, lang)}</dt>
            <dd className="font-display text-2xl font-extralight text-accent">{m.value}</dd>
            <dd className="mt-1 font-mono text-[0.6rem] font-light uppercase tracking-[0.14em] text-muted">{pick(m.label, lang)}</dd>
          </div>
        ))}
      </dl>
    )}

    <h4 className="mt-7 font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('experience.achievements')}</h4>
    <ul className="mt-3 space-y-2.5">
      {(item.achievements || []).map((a, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <li key={i} className="flex gap-3 text-sm font-light leading-relaxed text-ink/90">
          <LuCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{pick(a, lang)}</span>
        </li>
      ))}
    </ul>

    <h4 className="mt-7 font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('experience.stack')}</h4>
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {(item.stack || []).map((s, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <li key={i} className="chip">
          {pick(s, lang)}
        </li>
      ))}
    </ul>

    {item.link && (
      <a href={item.link} target="_blank" rel="noopener noreferrer" className="btn-primary mt-7 !py-2 text-xs">
        {t('experience.visit')}
        <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    )}
  </div>
);

const ExperienceSection = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();
  const { experience } = useContent();
  const [activeId, setActiveId] = useState(experience[0]?.id);
  const active = experience.find((e) => e.id === activeId) || experience[0];

  return (
    <SectionWrapper id="experiencia" tkey="experience">
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.25fr]">
        {/* Línea de tiempo */}
        {/* La guía vertical vive en su propia columna (centrada en los nodos) y nunca cruza las tarjetas;
            cada nodo tiene fondo sólido y z-10 para cortarla limpiamente. */}
        <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[calc(1.125rem_-_0.5px)] before:top-4 before:z-0 before:w-px before:bg-gradient-to-b before:from-accent/50 before:via-accent/20 before:to-transparent">
          {experience.map((item) => {
            const isActive = item.id === activeId;
            return (
              <li key={item.id} data-z-item className="group relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3">
                <span
                  className={`relative z-10 mt-3.5 grid h-9 w-9 place-items-center rounded-full border bg-canvas transition-colors ${
                    isActive ? 'border-accent text-accent' : 'border-line/20 text-muted group-hover:text-accent'
                  }`}
                  aria-hidden="true"
                >
                  <LuBriefcase className="h-4 w-4" />
                </span>
                <button
                  type="button"
                  onClick={() => setActiveId(isActive && window.innerWidth < 1024 ? null : item.id)}
                  aria-expanded={isActive}
                  aria-controls={`exp-panel-${item.id}`}
                  className={`spot flex w-full items-start gap-4 rounded-2xl border bg-transparent p-3.5 pr-4 text-left transition-[border-color] duration-500 ${
                    isActive ? 'border-accent/45' : 'border-transparent hover:border-line/15'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-mono text-[0.66rem] font-light uppercase tracking-[0.14em] text-muted">
                      {pick(item.period, lang)}
                      {item.current && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />}
                    </span>
                    <span className={`mt-1 block text-[0.95rem] font-light leading-snug transition-colors ${isActive ? 'text-accent' : 'text-ink/85 group-hover:text-accent'}`}>
                      {pick(item.role, lang)}
                    </span>
                    <span className="mt-0.5 block text-xs font-light text-champagne">{pick(item.company, lang)}</span>
                  </span>
                  <LuChevronDown
                    className={`mt-2 h-4 w-4 shrink-0 text-muted transition-colors lg:hidden ${isActive ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {/* Acordeón en móvil / tablet */}
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      id={`exp-panel-${item.id}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="card col-start-2 mt-2 overflow-hidden lg:hidden"
                    >
                      <ExperienceDetail item={item} index={experience.indexOf(item)} lang={lang} t={t} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        <div className="flex justify-center empty:hidden lg:col-start-1 lg:row-start-2">
          <AddButton kind="experience" label={t('admin.addExperience')} />
        </div>

        {/* Panel de detalle en desktop */}
        <div className="hidden lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block">
          <div data-z-item className="card spot sticky top-24">
            {active && (
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                aria-live="polite"
              >
                <ExperienceDetail item={active} index={experience.indexOf(active)} lang={lang} t={t} />
              </motion.div>
            </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
};

export default ExperienceSection;
