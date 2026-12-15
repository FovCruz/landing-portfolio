import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LuArrowUpRight,
  LuCheck,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuExternalLink,
  LuGithub,
  LuGlobe,
  LuLock,
  LuMail,
} from 'react-icons/lu';
import SectionWrapper from './SectionWrapper';
import Modal from './ui/Modal';
import Icon from './ui/Icon';
import { usePreferences } from '../context/AppContext';
import { isPrivateCase, pick } from '../data/portfolioData';
import { useAsset, useContent } from '../context/ContentContext';
import { AddButton, EditActions } from './edit/Editable';

/** `iconOnlyMobile`: en la grilla móvil 2×2 solo se muestra el candado (el texto queda para lectores de pantalla). */
const PrivateBadge = ({ t, short = false, iconOnlyMobile = false, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-canvas/70 px-2.5 py-1 font-mono text-[0.62rem] font-light uppercase tracking-[0.14em] text-accent backdrop-blur ${className}`}
  >
    <LuLock className="h-3 w-3" aria-hidden="true" />
    <span className={iconOnlyMobile ? 'max-md:sr-only' : undefined}>{t(short ? 'projects.privateShort' : 'projects.private')}</span>
  </span>
);


/**
 * Proyectos por página según el ancho: 3 × 2 en desktop, 2 × 2 en tablet.
 * En móvil (< 768px) no hay páginas: se muestran 2 × 2 y un botón "Ver más / Ver menos".
 */
export const MOBILE_INITIAL = 4;
const usePerPage = () => {
  const get = () => {
    if (typeof window === 'undefined' || !window.matchMedia) return 6;
    if (window.matchMedia('(min-width: 1024px)').matches) return 6;
    if (window.matchMedia('(min-width: 768px)').matches) return 4;
    return 0; // móvil
  };
  const [perPage, setPerPage] = useState(get);
  useEffect(() => {
    const onResize = () => setPerPage(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return perPage;
};

const ProjectVisual = ({ project, className = '' }) => {
  const asset = useAsset();
  return project.image ? (
    <img
      src={asset(project.image)}
      alt=""
      loading="lazy"
      className={`h-full w-full object-cover object-top opacity-90 saturate-[0.8] transition-[opacity,filter] duration-700 group-hover:opacity-100 group-hover:saturate-100 ${className}`}
    />
  ) : (
    <div className={`relative grid h-full w-full place-items-center overflow-hidden ${className}`}>
      <span className="absolute h-[140%] w-[70%] rounded-full border border-line/10" aria-hidden="true" />
      <span className="absolute h-[95%] w-[47%] rounded-full border border-line/10" aria-hidden="true" />
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgb(var(--accent)/0.08),transparent_60%)]" aria-hidden="true" />
      <span className="relative grid h-14 w-14 place-items-center rounded-full border border-accent/40 bg-canvas text-accent">
        <Icon name={project.icon} className="h-6 w-6" />
      </span>
    </div>
  );
};

const ProjectCard = ({ project, index, categoryLabel, lang, t, onOpen }) => (
  <li className="relative h-full">
    <EditActions kind="project" index={index} canMove compact className="absolute left-3 top-3" />
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="card spot group flex h-full w-full flex-col overflow-hidden text-left"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line/10">
        <ProjectVisual project={project} />
        {isPrivateCase(project) && <PrivateBadge t={t} short iconOnlyMobile className="absolute right-2 top-2 max-md:p-1.5 md:right-3 md:top-3" />}
      </div>
      <div className="flex flex-1 flex-col p-3.5 md:p-6">
        <p className="truncate font-mono text-[0.58rem] font-light uppercase tracking-[0.16em] text-champagne md:text-[0.64rem] md:tracking-[0.2em]">
          {pick(categoryLabel[project.categories[0]], lang)}
        </p>
        <h3 className="mt-2 line-clamp-3 text-[0.85rem] font-light leading-snug text-accent md:mt-3 md:line-clamp-none md:text-[1.15rem]">{pick(project.title, lang)}</h3>
        <p className="mt-3 line-clamp-3 hidden text-sm font-light leading-relaxed text-muted md:block">{pick(project.summary, lang)}</p>

        {project.metrics?.length > 0 && (
          <p className="mt-4 hidden font-mono text-[0.72rem] font-light text-champagne md:block">
            {project.metrics[0].value} · {pick(project.metrics[0].label, lang)}
          </p>
        )}

        <ul className="mt-5 hidden flex-wrap gap-1.5 md:flex">
          {project.stack.slice(0, 4).map((s, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <li key={i} className="chip">
              {pick(s, lang)}
            </li>
          ))}
          {project.stack.length > 4 && <li className="chip">+{project.stack.length - 4}</li>}
        </ul>

        <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[0.72rem] font-light tracking-wide text-accent/80 transition-colors group-hover:text-accent md:pt-6 md:text-[0.8rem]">
          {t('projects.details')}
          <LuArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </button>
  </li>
);

const MetaItem = ({ label, value }) =>
  value ? (
    <div>
      <dt className="font-mono text-[0.64rem] font-light uppercase tracking-[0.18em] text-muted">{label}</dt>
      <dd className="mt-1.5 text-sm font-light text-accent">{value}</dd>
    </div>
  ) : null;

const ProjectDetail = ({ project, categoryLabel, contact, lang, t }) => (
  <article>
    <div className="group relative aspect-[21/9] w-full overflow-hidden border-b border-line/10">
      <ProjectVisual project={project} />
    </div>
    <div className="space-y-7 p-5 sm:p-8">
      <div>
        <p className="font-mono text-[0.68rem] font-light uppercase tracking-[0.2em] text-champagne">
          {project.categories.map((c) => pick(categoryLabel[c], lang)).join(' · ')}
        </p>
        <p className="mt-3 text-base font-light leading-relaxed text-muted sm:text-lg">{pick(project.summary, lang)}</p>
      </div>

      <dl className="grid grid-cols-2 gap-4 border-y border-line/15 py-5 sm:grid-cols-4">
        <MetaItem label={t('projects.client')} value={pick(project.client, lang)} />
        <MetaItem label={t('projects.industry')} value={pick(project.industry, lang)} />
        <MetaItem label={t('projects.duration')} value={pick(project.duration, lang)} />
        <MetaItem label={t('projects.delivered')} value={pick(project.delivered, lang)} />
      </dl>

      {project.metrics?.length > 0 && (
        <section>
          <h4 className="font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('projects.impact')}</h4>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {project.metrics.map((m, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <div key={i} className="rounded-xl border border-line/15 p-3">
                <dt className="sr-only">{pick(m.label, lang)}</dt>
                <dd className="font-display text-2xl font-extralight text-accent">{m.value}</dd>
                <dd className="mt-0.5 text-xs text-muted">{pick(m.label, lang)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h4 className="font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('projects.challenge')}</h4>
          <p className="mt-2 text-sm font-light leading-relaxed text-ink/90">{pick(project.challenge, lang)}</p>
        </section>
        <section>
          <h4 className="font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('projects.solution')}</h4>
          <p className="mt-2 text-sm font-light leading-relaxed text-ink/90">{pick(project.solution, lang)}</p>
        </section>
      </div>

      {project.highlights?.length > 0 && (
        <section>
          <h4 className="font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('projects.highlights')}</h4>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {project.highlights.map((h, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <li key={i} className="flex gap-2.5 text-sm font-light text-ink/90">
                <LuCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {pick(h, lang)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h4 className="font-mono text-[0.66rem] font-light uppercase tracking-[0.22em] text-champagne">{t('projects.stack')}</h4>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {project.stack.map((s, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <li key={i} className="chip">
              {pick(s, lang)}
            </li>
          ))}
        </ul>
      </section>

      {isPrivateCase(project) && (
        <div className="flex flex-col gap-4 rounded-2xl border border-accent/25 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <PrivateBadge t={t} />
            <p className="mt-3 text-sm font-light leading-relaxed text-muted">{t('projects.privateText')}</p>
          </div>
          <a
            href={`mailto:${contact.email}?subject=${encodeURIComponent(`${t('projects.privateSubject')}: ${pick(project.title, lang)}`)}`}
            className="btn-secondary shrink-0 !py-2.5"
          >
            <LuMail className="h-4 w-4" aria-hidden="true" />
            {t('projects.privateCta')}
          </a>
        </div>
      )}

      {(project.links.live || project.links.repo || project.links.case) && (
        <div className="flex flex-wrap gap-3 border-t border-line/10 pt-6">
          {project.links.live && (
            <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="btn-primary !py-2.5">
              <LuGlobe className="h-4 w-4" aria-hidden="true" />
              {t('projects.live')}
            </a>
          )}
          {project.links.repo && (
            <a href={project.links.repo} target="_blank" rel="noopener noreferrer" className="btn-secondary !py-2.5">
              <LuGithub className="h-4 w-4" aria-hidden="true" />
              {t('projects.repo')}
            </a>
          )}
          {project.links.case && (
            <a href={project.links.case} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2.5">
              <LuExternalLink className="h-4 w-4" aria-hidden="true" />
              {t('projects.case')}
            </a>
          )}
        </div>
      )}
    </div>
  </article>
);

const ProjectsSection = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();
  const perPage = usePerPage();
  const { projects, projectCategories, contact } = useContent();
  const categoryLabel = useMemo(() => Object.fromEntries(projectCategories.map((c) => [c.key, c.label])), [projectCategories]);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const mobile = perPage === 0;
  // `selectedId` se conserva al cerrar para que la animación de salida no quede vacía.
  const [selectedId, setSelectedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const selected = projects.find((p) => p.id === selectedId) || null;
  const openProject = (project) => {
    setSelectedId(project.id);
    setModalOpen(true);
  };

  const counts = useMemo(() => {
    const map = { all: projects.length };
    projects.forEach((p) => p.categories.forEach((c) => (map[c] = (map[c] || 0) + 1)));
    return map;
  }, [projects]);

  const filtered = filter === 'all' ? projects : projects.filter((p) => p.categories.includes(filter));
  const pages = mobile ? 1 : Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pages - 1);
  const visible = mobile
    ? filtered.slice(0, expanded ? filtered.length : MOBILE_INITIAL)
    : filtered.slice(current * perPage, current * perPage + perPage);
  const canExpand = mobile && filtered.length > MOBILE_INITIAL;

  const selectFilter = (key) => {
    setFilter(key);
    setPage(0);
    setExpanded(false);
  };
  const toggleExpanded = () => {
    // Al contraer, se vuelve al inicio de la grilla para no quedar perdido más abajo.
    if (expanded) document.getElementById('proyectos-grid')?.scrollIntoView?.({ block: 'start' });
    setExpanded((v) => !v);
  };
  const go = (next) => setPage((next + pages) % pages);
  const pad = (n) => String(n).padStart(2, '0');

  return (
    <SectionWrapper id="proyectos" tkey="projects">
      <div data-z-item className="-mx-5 mb-10 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
        <div role="group" aria-label={t('projects.filterLabel')} className="flex min-w-max gap-1 border-b border-line/15">
          {projectCategories.map((cat) => {
            const isActive = filter === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectFilter(cat.key)}
                className={`relative px-4 pb-3.5 pt-2 text-sm font-light tracking-wide transition-colors duration-300 ${
                  isActive ? 'text-accent' : 'text-muted hover:text-accent'
                }`}
              >
                {pick(cat.label, lang)}
                <span className="ml-2 font-mono text-[0.66rem] text-muted/80">{pad(counts[cat.key] || 0)}</span>
                {isActive && (
                  <motion.span
                    layoutId="project-filter"
                    className="absolute inset-x-3 -bottom-px h-px bg-accent"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-8 flex justify-center empty:hidden">
        <AddButton kind="project" label={t('admin.addProject')} />
      </div>

      <p className="sr-only" aria-live="polite">
        {t('projects.count', { count: filtered.length })} · {t('projects.page', { page: current + 1, total: pages })}
      </p>

      {filtered.length === 0 ? (
        <p className="text-muted">{t('projects.empty')}</p>
      ) : (
        <div data-z-item id="proyectos-grid" className="scroll-mt-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={`${filter}-${current}-${perPage}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid auto-rows-fr grid-cols-2 gap-3 sm:gap-4 md:gap-6 lg:grid-cols-3"
            >
              {visible.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={projects.indexOf(project)}
                  categoryLabel={categoryLabel}
                  lang={lang}
                  t={t}
                  onOpen={openProject}
                />
              ))}
            </motion.ul>
          </AnimatePresence>

          {canExpand && (
            <div className="mt-8 flex justify-center">
              <button type="button" onClick={toggleExpanded} aria-expanded={expanded} aria-controls="proyectos-grid" className="btn-secondary">
                {expanded ? t('projects.showLess') : t('projects.showMore', { count: filtered.length - MOBILE_INITIAL })}
                <LuChevronDown className={`h-4 w-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </div>
          )}

          {pages > 1 && (
            <nav aria-label={t('projects.pagesLabel')} className="mt-10 flex items-center justify-center gap-5">
              <button type="button" onClick={() => go(current - 1)} className="icon-btn h-10 w-10" aria-label={t('a11y.prev')}>
                <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <ol className="flex items-center gap-2">
                {Array.from({ length: pages }, (_, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={i === current ? 'page' : undefined}
                      aria-label={t('projects.page', { page: i + 1, total: pages })}
                      className="group block py-3"
                    >
                      <span
                        className={`block h-px transition-all duration-500 ${i === current ? 'w-10 bg-accent' : 'w-5 bg-line/30 group-hover:bg-accent/60'}`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ol>
              <span className="font-mono text-[0.72rem] font-light tracking-[0.16em] text-muted" aria-hidden="true">
                {pad(current + 1)} / {pad(pages)}
              </span>
              <button type="button" onClick={() => go(current + 1)} className="icon-btn h-10 w-10" aria-label={t('a11y.next')}>
                <LuChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        labelledBy="project-modal-title"
        size="max-w-4xl"
        title={
          selected && (
            <h3 id="project-modal-title" className="truncate text-base font-light text-accent sm:text-lg">
              {pick(selected.title, lang)}
            </h3>
          )
        }
      >
        {selected && <ProjectDetail project={selected} categoryLabel={categoryLabel} contact={contact} lang={lang} t={t} />}
      </Modal>
    </SectionWrapper>
  );
};

export default ProjectsSection;
