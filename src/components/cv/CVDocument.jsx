import React from 'react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../data/portfolioData';
import { useContent } from '../../context/ContentContext';

/**
 * Renderizado limpio del CV (vista interactiva del visor). Usa la misma fuente de datos que
 * scripts/generate-cv.mjs, por lo que el PDF descargable y esta vista nunca se desalinean.
 */
const CV_PROJECT_IDS = ['rpa-ocr-uf', 'ai-quoter', 'sre-observability', 'krondata-platform', 'cnc', 'defensoria'];

const Heading = ({ children }) => (
  <h3 className="mb-3 border-b border-slate-200 pb-1.5 font-display text-[0.8rem] font-bold uppercase tracking-[0.16em] text-cyan-700">
    {children}
  </h3>
);

const CVDocument = ({ lang }) => {
  const { t } = useTranslation();
  const { channels, education, experience, profile, projects, skillAreas } = useContent();
  const cvProjects = CV_PROJECT_IDS.map((id) => projects.find((p) => p.id === id)).filter(Boolean);

  return (
    <article className="cv-printable mx-auto max-w-[52rem] bg-white px-6 py-8 text-[0.9rem] leading-relaxed text-slate-800 sm:px-10 sm:py-10">
      <header className="border-b-2 border-cyan-600 pb-5">
        <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">{profile.name}</h2>
        <p className="mt-1 text-sm font-semibold text-cyan-700">{pick(profile.degree, lang)}</p>
        <p className="mt-1 text-sm text-slate-600">{pick(profile.headline, lang)}</p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
          {channels.map((ch) => (
            <li key={ch.key}>
              <a href={ch.href} target={ch.href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className="hover:text-cyan-700">
                <span className="font-semibold text-slate-800">{pick(ch.label, lang)}:</span> {pick(ch.detail, lang)}
              </a>
            </li>
          ))}
        </ul>
      </header>

      <section className="mt-6">
        <Heading>{t('cv.summary')}</Heading>
        <p>
          {pick(profile.valueProp, lang)} {pick(profile.pitch, lang)}
        </p>
      </section>

      <section className="mt-6">
        <Heading>{t('cv.experience')}</Heading>
        <div className="space-y-5">
          {experience.map((job) => (
            <div key={job.id} className="break-inside-avoid">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h4 className="font-sans text-[0.95rem] font-bold text-slate-900">{pick(job.role, lang)}</h4>
                <span className="text-xs font-semibold text-slate-500">{pick(job.period, lang)}</span>
              </div>
              <p className="text-sm font-medium text-cyan-700">
                {pick(job.company, lang)} · {pick(job.org, lang)} <span className="text-slate-500">· {pick(job.mode, lang)}</span>
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-cyan-600">
                {job.achievements.map((a) => (
                  <li key={a.es.slice(0, 32)}>{pick(a, lang)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <Heading>{t('cv.projects')}</Heading>
        <ul className="grid gap-3 sm:grid-cols-2">
          {cvProjects.map((p) => (
            <li key={p.id} className="break-inside-avoid rounded-lg border border-slate-200 p-3">
              <p className="font-semibold text-slate-900">{pick(p.title, lang)}</p>
              <p className="mt-1 text-xs text-slate-600">{pick(p.summary, lang)}</p>
              <p className="mt-1.5 text-[0.7rem] text-slate-500">{p.stack.slice(0, 6).map((s) => pick(s, lang)).join(' · ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <Heading>{t('cv.skills')}</Heading>
        <dl className="space-y-2">
          {skillAreas.map((area) => (
            <div key={area.key} className="sm:flex sm:gap-3">
              <dt className="shrink-0 font-semibold text-slate-900 sm:w-56">{pick(area.title, lang)}</dt>
              <dd className="text-slate-700">{area.items.map((i) => pick(i, lang)).join(' · ')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-6">
        <Heading>{t('cv.education')}</Heading>
        <ul className="space-y-2">
          {education.map((ed) => (
            <li key={ed.id} className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span>
                <span className="font-semibold text-slate-900">{pick(ed.title, lang)}</span>
                <span className="text-slate-600"> — {pick(ed.institution, lang)}</span>
              </span>
              <span className="text-xs font-semibold text-slate-500">{pick(ed.date, lang)}</span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
};

export default CVDocument;
