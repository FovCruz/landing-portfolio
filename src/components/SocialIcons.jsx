import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { LuDownload, LuEye, LuMessageCircle, LuX } from 'react-icons/lu';
import Icon from './ui/Icon';
import { useCV, usePreferences } from '../context/AppContext';
import { pick } from '../data/portfolioData';
import { useAsset, useContent } from '../context/ContentContext';

/**
 * Barra flotante de RRSS / contacto.
 * - Desktop (lg+): columna fija a la izquierda, siempre visible, + correo vertical a la derecha (xl+).
 * - Móvil: botón flotante (speed dial) abajo a la derecha que despliega todos los canales.
 */
const linkProps = (href) => (/^(mailto:|tel:)/.test(href) ? {} : { target: '_blank', rel: 'noopener noreferrer' });

const SocialIcons = () => {
  const { t } = useTranslation();
  const { lang } = usePreferences();
  const { openCV } = useCV();
  const [open, setOpen] = useState(false);
  const { channels, contact, cvFiles } = useContent();
  const asset = useAsset();
  const cvUrl = asset(cvFiles[lang]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const toAction = (ch) => ({
    key: ch.key,
    sidebar: ch.sidebar !== false,
    label: pick(ch.label, lang),
    href: ch.href,
    icon: <Icon name={ch.icon} className="h-[1.3rem] w-[1.3rem]" />,
  });
  // Orden de la barra lateral (desktop): GitHub, LinkedIn, Correo, WhatsApp, (otros marcados) | Descargar CV, Ver CV.
  const sideOrder = ['github', 'linkedin', 'email', 'whatsapp'];
  const rank = (ch) => (sideOrder.includes(ch.key) ? sideOrder.indexOf(ch.key) : sideOrder.length);
  const channelActions = [...channels].sort((a, b) => rank(a) - rank(b)).map(toAction);
  const actions = [
    ...channelActions,
    { key: 'cv-download', label: t('hero.downloadCV'), href: cvUrl, download: true, icon: <LuDownload className="h-[1.3rem] w-[1.3rem]" aria-hidden="true" /> },
    { key: 'cv-view', label: t('hero.viewCV'), onClick: openCV, icon: <LuEye className="h-[1.3rem] w-[1.3rem]" aria-hidden="true" /> },
  ];
  const sideActions = actions.filter((a) => a.sidebar !== false);

  const itemClass = (key) =>
    'group relative grid h-11 w-11 place-items-center rounded-full text-accent/70 transition-colors duration-300 hover:text-accent';

  const renderAction = (a, withLabel = false) => {
    const content = (
      <>
        {a.icon}
        {withLabel ? (
          <span className="text-sm font-light text-ink">{a.label}</span>
        ) : (
          <span className="tooltip left-full top-1/2 ml-3 -translate-y-1/2">
            {a.label}
          </span>
        )}
      </>
    );
    const cls = withLabel
      ? 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-accent/80 hover:text-accent'
      : itemClass(a.key);

    if (a.onClick) {
      return (
        <button
          type="button"
          className={cls}
          aria-label={withLabel ? undefined : a.label}
          onClick={() => {
            setOpen(false);
            a.onClick();
          }}
        >
          {content}
        </button>
      );
    }
    return (
      <a
        href={a.href}
        className={cls}
        aria-label={withLabel ? undefined : a.label}
        download={a.download || undefined}
        onClick={() => setOpen(false)}
        {...(a.download ? {} : linkProps(a.href))}
      >
        {content}
      </a>
    );
  };

  return (
    <>
      {/* Desktop: barra lateral izquierda (iconos + línea vertical fina) */}
      <nav aria-label={t('a11y.social')} className="fixed bottom-0 left-5 z-40 hidden w-11 flex-col items-center gap-5 lg:flex xl:left-8">
        <ul className="flex flex-col items-center gap-1">
          {sideActions.map((a) => (
            <React.Fragment key={a.key}>
              {a.key === 'cv-download' && <li aria-hidden="true" className="my-1.5 h-px w-4 bg-accent/30" />}
              <li>{renderAction(a)}</li>
            </React.Fragment>
          ))}
        </ul>
        <span className="h-24 w-px bg-gradient-to-b from-accent/60 to-accent/10" aria-hidden="true" />
      </nav>

      {/* Desktop: correo vertical a la derecha + línea */}
      <div className="fixed bottom-0 right-5 z-40 hidden w-11 flex-col items-center gap-5 lg:flex xl:right-8">
        <a
          href={`mailto:${contact.email}`}
          className="font-mono text-[0.72rem] font-light tracking-[0.24em] text-accent/70 transition-colors duration-300 [writing-mode:vertical-rl] hover:text-accent"
         
        >
          {contact.email}
        </a>
        <span className="h-24 w-px bg-gradient-to-b from-accent/60 to-accent/10" aria-hidden="true" />
      </div>

      {/* Móvil / tablet: speed dial */}
      <div className="fixed bottom-5 right-4 z-40 lg:hidden">
        <AnimatePresence>
          {open && (
            <motion.nav
              id="mobile-contact"
              aria-label={t('a11y.social')}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="glass absolute bottom-16 right-0 w-60 rounded-2xl p-2"
            >
              <ul className="flex flex-col">
                {actions.map((a) => (
                  <li key={a.key}>{renderAction(a, true)}</li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
        <div className="flex items-center gap-2">
          {!open && (
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="glass grid h-12 w-12 place-items-center rounded-full !border-accent/40 text-accent transition-colors hover:!border-accent"
            >
              <Icon name="whatsapp" className="h-6 w-6" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-contact"
            aria-label={open ? t('a11y.closeContact') : t('a11y.openContact')}
            className="grid h-14 w-14 place-items-center rounded-full border border-accent bg-accent text-on-accent shadow-glow transition-colors"
          >
            {open ? <LuX className="h-6 w-6" aria-hidden="true" /> : <LuMessageCircle className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </>
  );
};

export default SocialIcons;
