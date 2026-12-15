import React from 'react';
import SectionWrapper from './SectionWrapper';
import Icon from './ui/Icon';
import { usePreferences } from '../context/AppContext';
import { pick } from '../data/portfolioData';
import { useContent } from '../context/ContentContext';
import { Editable } from './edit/Editable';

const AboutMeSection = () => {
  const { lang } = usePreferences();
  const { profile } = useContent();

  return (
    <SectionWrapper id="perfil" tkey="profile">
      <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="space-y-6 text-base font-light leading-relaxed text-muted sm:text-[1.05rem]">
          {profile.about.map((paragraph, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <Editable key={i} path={['profile', 'about', i]} as="p" multiline data-z-item className={`block ${i === 0 ? 'text-ink/90' : ''}`} />
          ))}
        </div>

        <ul className="grid gap-3 sm:auto-rows-fr sm:grid-cols-2 sm:gap-4 lg:grid-cols-1">
          {profile.pillars.map((pillar, pi) => (
            <li key={pillar.key} data-z-item className="card spot group flex h-full items-start gap-4 p-4 sm:p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-accent/30 bg-canvas text-accent transition-colors duration-500 group-hover:border-accent/70">
                <Icon name={pillar.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <Editable path={['profile', 'pillars', pi, 'title']} as="h3" className="block text-[1.02rem] font-light leading-snug text-accent" />
                <Editable path={['profile', 'pillars', pi, 'text']} as="p" multiline className="mt-1.5 block text-sm font-light leading-relaxed text-muted" />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dl data-z-item className="mt-16 grid grid-cols-2 border-y border-line/15 sm:grid-cols-4 sm:divide-x sm:divide-line/15">
        {profile.stats.map((stat, i) => (
          <div
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            className={`px-4 py-7 text-center ${i < 2 ? 'border-b border-line/15 sm:border-b-0' : ''} ${i % 2 === 0 ? 'border-r border-line/15 sm:border-r-0' : ''}`}
          >
            <dt className="sr-only">{pick(stat.label, lang)}</dt>
            <Editable path={['profile', 'stats', i, 'value']} as="dd" className="font-display text-4xl font-extralight text-accent" />
            <Editable
              path={['profile', 'stats', i, 'label']}
              as="dd"
              className="mx-auto mt-2 max-w-[12rem] font-mono text-[0.64rem] font-light uppercase leading-relaxed tracking-[0.16em] text-muted"
            />
          </div>
        ))}
      </dl>
    </SectionWrapper>
  );
};

export default AboutMeSection;
