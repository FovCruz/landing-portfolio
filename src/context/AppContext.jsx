import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGS } from '../i18n';

/**
 * Preferencias globales del sitio (tema, tamaño de fuente, idioma) + estado del visor de CV.
 * Persisten en localStorage con claves `pref-*` (nuevas: el sitio anterior guardaba
 * theme=light por defecto, lo que habría dejado a visitantes recurrentes fuera del tema oscuro).
 */

export const FONT_SIZES = { sm: '14px', md: '16px', lg: '18px' };
export const THEMES = ['dark', 'light'];
/** Ciclo del botón Aa: Mediano → Grande → Pequeño → Mediano. */
export const FONT_CYCLE = { md: 'lg', lg: 'sm', sm: 'md' };

const read = (key, fallback, allowed) => {
  try {
    const value = localStorage.getItem(key);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible (modo privado, etc.) */
  }
};

const PreferencesContext = createContext(null);
const CVContext = createContext(null);

export const AppProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [theme, setThemeState] = useState(() => read('pref-theme', 'dark', THEMES));
  const [fontSize, setFontSizeState] = useState(() => read('pref-font', 'md', Object.keys(FONT_SIZES)));
  const [cvOpen, setCvOpen] = useState(false);

  const lang = SUPPORTED_LANGS.includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'es';

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0e14' : '#faf7f2');
    write('pref-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZES[fontSize];
    document.documentElement.dataset.fontSize = fontSize;
    write('pref-font', fontSize);
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.lang = lang;
    write('pref-lang', lang);
  }, [lang]);

  const setTheme = useCallback((value) => setThemeState(THEMES.includes(value) ? value : 'dark'), []);
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const setFontSize = useCallback((value) => setFontSizeState(FONT_SIZES[value] ? value : 'md'), []);
  const cycleFontSize = useCallback(() => setFontSizeState((f) => FONT_CYCLE[f] || 'md'), []);
  const setLang = useCallback((value) => i18n.changeLanguage(SUPPORTED_LANGS.includes(value) ? value : 'es'), [i18n]);

  const preferences = useMemo(
    () => ({ theme, setTheme, toggleTheme, fontSize, setFontSize, cycleFontSize, lang, setLang }),
    [theme, setTheme, toggleTheme, fontSize, setFontSize, cycleFontSize, lang, setLang]
  );

  const cv = useMemo(
    () => ({ isOpen: cvOpen, openCV: () => setCvOpen(true), closeCV: () => setCvOpen(false) }),
    [cvOpen]
  );

  return (
    <PreferencesContext.Provider value={preferences}>
      <CVContext.Provider value={cv}>{children}</CVContext.Provider>
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences debe usarse dentro de <AppProvider>');
  return ctx;
};

export const useCV = () => {
  const ctx = useContext(CVContext);
  if (!ctx) throw new Error('useCV debe usarse dentro de <AppProvider>');
  return ctx;
};
