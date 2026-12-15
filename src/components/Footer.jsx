import React from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowUp } from 'react-icons/lu';
import Icon from './ui/Icon';
import { NAV_ITEMS } from './Navbar';
import { usePreferences } from '../context/AppContext';
import { pick } from '../data/portfolioData';
import { useContent } from '../context/ContentContext';

const Footer = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();
  const { channels, profile } = useContent();
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-line/15 pb-28 pt-14 lg:px-16 lg:pb-14 xl:px-20" role="contentinfo">
      <div className="container-page grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="font-display text-xl font-extralight text-accent">{profile.name}</p>
          <p className="mt-2 max-w-sm text-sm font-light text-muted">{pick(profile.title, lang)}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {channels.map((ch) => (
              <li key={ch.key}>
                <a
                  href={ch.href}
                  {...(/^(mailto:|tel:)/.test(ch.href) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  aria-label={pick(ch.label, lang)}
                  title={pick(ch.label, lang)}
                  className="glow-edge grid h-11 w-11 place-items-center rounded-full border border-line/15 bg-canvas text-accent/75 transition-colors duration-300 hover:border-accent/60 hover:text-accent"
                >
                  <Icon name={ch.icon} className="h-[1.3rem] w-[1.3rem]" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t('a11y.mainNav')}>
          <ul className="grid grid-cols-2 gap-2.5 text-sm font-light">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="text-muted transition-colors hover:text-accent">
                  {t(item.key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col items-start gap-3 text-sm font-light text-muted md:items-end md:text-right">
          <a href="#inicio" className="btn-primary !px-4 !py-2 text-xs">
            <LuArrowUp className="h-4 w-4" aria-hidden="true" />
            {t('footer.backTop')}
          </a>
          <p>
            © {year} {profile.name}. {t('footer.rights')}
          </p>
          <p className="text-xs">{t('footer.built')}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
