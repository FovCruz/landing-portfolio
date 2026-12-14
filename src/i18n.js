import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from './locales/en/translation.json';
import translationES from './locales/es/translation.json';
import { defaultContent } from './data/portfolioData';
import { getIn } from './utils/path';

export const SUPPORTED_LANGS = ['es', 'en'];
const BASE = { es: translationES, en: translationEN };

const readStoredLang = () => {
  try {
    const stored = localStorage.getItem('pref-lang');
    return SUPPORTED_LANGS.includes(stored) ? stored : 'es';
  } catch {
    return 'es';
  }
};

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: translationEN },
    es: { translation: translationES },
  },
  lng: readStoredLang(),
  fallbackLng: 'es',
  supportedLngs: SUPPORTED_LANGS,
  interpolation: { escapeValue: false },
  // Re-render al cambiar textos en caliente (overrides del modo administrador).
  react: { bindI18nStore: 'added' },
});

/** Texto original (translation.json) de una clave, sin overrides. */
export const baseLabel = (lang, key) => getIn(BASE[lang], key);

/**
 * Aplica los textos de interfaz sobrescritos desde el modo administrador (content.i18n = { es: { 'a.b': '…' } }).
 * Las claves que estaban en `previous` y ya no están en `next` vuelven a su texto original.
 */
export const applyLabelOverrides = (next = {}, previous = {}) => {
  SUPPORTED_LANGS.forEach((lang) => {
    const now = next[lang] || {};
    const before = previous[lang] || {};
    Object.keys(before).forEach((key) => {
      if (!(key in now)) {
        const original = getIn(BASE[lang], key);
        if (typeof original === 'string') i18n.addResource(lang, 'translation', key, original, { silent: true });
      }
    });
    Object.entries(now).forEach(([key, value]) => {
      if (typeof value === 'string') i18n.addResource(lang, 'translation', key, value, { silent: true });
    });
  });
  i18n.store.emit('added');
};

applyLabelOverrides(defaultContent.i18n);

export default i18n;
