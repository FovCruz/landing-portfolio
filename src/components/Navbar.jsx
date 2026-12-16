import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LuBriefcase,
  LuFolderOpen,
  LuGraduationCap,
  LuHome,
  LuMail,
  LuMenu,
  LuMoon,
  LuSun,
  LuUser,
  LuX,
} from 'react-icons/lu';
import { usePreferences } from '../context/AppContext';
import { FlagCL, FlagUK } from './ui/Flags';
import BrandLogo from './ui/BrandLogo';
import { navigateToSection } from '../hooks/useZAxisScroll';

/** Orden del menú = orden de las secciones en la página. */
export const NAV_ITEMS = [
  { id: 'inicio', key: 'nav.home', icon: LuHome },
  { id: 'proyectos', key: 'nav.projects', icon: LuFolderOpen },
  { id: 'experiencia', key: 'nav.experience', icon: LuBriefcase },
  { id: 'conocimientos', key: 'nav.skills', icon: LuGraduationCap },
  { id: 'perfil', key: 'nav.profile', icon: LuUser },
  { id: 'contacto', key: 'nav.contact', icon: LuMail },
];


/** Sección visible actualmente (para resaltar el enlace activo). */
const useActiveSection = (ids) => {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
};

const SECTION_IDS = NAV_ITEMS.map((i) => i.id);
const SIZE_KEY = { sm: 'a11y.sizeSm', md: 'a11y.sizeMd', lg: 'a11y.sizeLg' };

/** Exactamente 3 controles: tamaño de letra (ciclo), idioma (bandera) y tema (sol/luna). */
export const PreferenceControls = ({ tooltipBelow = true }) => {
  const { t } = useTranslation();
  const { lang, setLang, fontSize, cycleFontSize, theme, toggleTheme } = usePreferences();
  const tipPos = tooltipBelow ? 'left-1/2 top-full mt-2 -translate-x-1/2' : 'bottom-full left-1/2 mb-2 -translate-x-1/2';

  const sizeName = t(SIZE_KEY[fontSize]);
  const langLabel = lang === 'es' ? t('a11y.toEnglish') : t('a11y.toSpanish');
  const themeLabel = theme === 'dark' ? t('a11y.toLight') : t('a11y.toDark');

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={cycleFontSize}
        className="icon-btn group h-11 w-11"
        aria-label={t('a11y.fontCycle', { size: sizeName })}
      >
        <span className="font-display text-[1.05rem] font-light leading-none tracking-tight" aria-hidden="true">
          A<span className="text-[0.72em]">a</span>
        </span>
        <span className={`tooltip ${tipPos}`} aria-hidden="true">
          {sizeName}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
        className="icon-btn group h-11 w-11 overflow-visible"
        aria-label={langLabel}
        lang={lang === 'es' ? 'en' : 'es'}
      >
        <span className="overflow-hidden rounded-[3px] ring-1 ring-line/20">
          {lang === 'es' ? <FlagCL className="block h-4 w-6" /> : <FlagUK className="block h-4 w-[1.6rem]" />}
        </span>
        <span className={`tooltip ${tipPos}`} aria-hidden="true">
          {lang === 'es' ? 'Español' : 'English'}
        </span>
      </button>

      <button type="button" onClick={toggleTheme} className="icon-btn group h-11 w-11" aria-label={themeLabel}>
        {theme === 'dark' ? <LuSun className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" /> : <LuMoon className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />}
        <span className={`tooltip ${tipPos}`} aria-hidden="true">
          {themeLabel}
        </span>
      </button>
    </div>
  );
};

const Brand = ({ onClick }) => {
  const { t } = useTranslation();
  return (
    <a href="#inicio" className="group flex min-w-0 items-center gap-3 justify-self-start" onClick={onClick} aria-label={t('brand.line1')}>
      <BrandLogo className="h-11 w-11 shrink-0" />
      <span className="flex flex-col leading-tight" aria-hidden="true">
        <span className="font-display text-[1rem] font-light tracking-wide text-accent">{t('brand.line1')}</span>
        <span className="mt-0.5 font-mono text-[0.62rem] font-light tracking-wide text-accent/70">{t('brand.line2')}</span>
      </span>
    </a>
  );
};

const Navbar = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  // Menú móvil: cierra, libera cualquier bloqueo de scroll y navega en el cuadro siguiente,
  // cuando el menú ya empezó a cerrarse (igual en ES y EN: se navega por id, no por texto).
  const goTo = (event, id) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);
    document.body.style.removeProperty('overflow');
    document.documentElement.style.removeProperty('overflow');
    window.requestAnimationFrame(() => navigateToSection(id));
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-full focus:border focus:border-accent focus:bg-canvas focus:px-4 focus:py-2 focus:text-accent"
      >
        {t('a11y.skip')}
      </a>
      <nav
        aria-label={t('a11y.mainNav')}
        className={`border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || open ? 'glass !border-x-0 !border-t-0 border-line/10' : 'border-transparent bg-transparent'
        }`}
      >
        {/* Mismos bordes que las barras laterales fijas (left/right-5 · xl:8): logo sobre la columna de
            iconos izquierda, controles sobre la del correo, y el menú centrado exacto en la página. */}
        <div data-header-bar className="grid h-[4.5rem] w-full grid-cols-[1fr_auto] items-center gap-4 px-5 xl:grid-cols-[1fr_auto_1fr] xl:px-8">
          <Brand onClick={(event) => goTo(event, 'inicio')} />

          <ul className="hidden items-center xl:flex">
            {NAV_ITEMS.map(({ id, key, icon: ItemIcon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className={`nav-link flex items-center gap-2 px-2.5 py-2 text-[0.85rem] font-light leading-none tracking-wide 2xl:px-3.5 transition-colors duration-300 ${
                    active === id ? 'text-accent' : 'text-accent/70 hover:text-accent'
                  }`}
                >
                  <ItemIcon className="h-[1.1rem] w-[1.1rem] opacity-80" aria-hidden="true" />
                  {t(key)}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 justify-self-end">
            <div className="hidden sm:block">
              <PreferenceControls />
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="icon-btn h-11 w-11 xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
            >
              {open ? <LuX className="h-5 w-5" aria-hidden="true" /> : <LuMenu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              /* Sin animar `height: 'auto'`: framer-motion mide el layout para esa animación y, al
                 terminar, restaura el scroll con window.scrollTo(0, y), lo que cancelaba el scroll
                 suave hacia la sección elegida. Un recorte (clip-path) no necesita medir nada. */
              initial={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="border-t border-line/10 xl:hidden"
            >
              <div className="space-y-5 px-5 py-5 sm:px-8">
                <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
                  {NAV_ITEMS.map(({ id, key, icon: ItemIcon }) => (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        onClick={(event) => goTo(event, id)}
                        aria-current={active === id ? 'true' : undefined}
                        className={`flex items-center gap-2.5 border-b border-line/10 py-3 text-sm font-light ${
                          active === id ? 'text-accent' : 'text-accent/70'
                        }`}
                      >
                        <ItemIcon className="h-[1.1rem] w-[1.1rem]" aria-hidden="true" />
                        {t(key)}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="sm:hidden">
                  <PreferenceControls tooltipBelow={false} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};

export default Navbar;
