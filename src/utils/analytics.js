/**
 * Telemetría del sitio público (capas 1 y 2).
 *
 * - Vercel Web Analytics: `analyticsBeforeSend` descarta los eventos de tus propias sesiones.
 * - /api/visit: un POST silencioso por carga de página, con `keepalive`, cuando el navegador está
 *   ocioso. Nunca bloquea la carga ni muestra errores.
 *
 * Se excluyen: el modo administrador (y para siempre el navegador donde iniciaste sesión, vía
 * localStorage), /login_admin, navegadores automatizados y el entorno de desarrollo / pruebas.
 */
import { ADMIN_PATH, hasSession } from '../admin/session';

export const VISIT_ENDPOINT = '/api/visit';
export const NO_TRACK_KEY = 'kd-no-track';

const safe = (fn, fallback) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

/** Marca este navegador como del administrador: deja de contar en ambas capas. */
export const markAdminDevice = () => safe(() => window.localStorage.setItem(NO_TRACK_KEY, '1'));

export const isExcluded = () =>
  safe(
    () =>
      hasSession() ||
      window.localStorage.getItem(NO_TRACK_KEY) === '1' ||
      window.location.pathname.replace(/\/+$/, '').toLowerCase() === ADMIN_PATH ||
      navigator.webdriver === true,
    true
  );

/** Middleware de @vercel/analytics: devolver null cancela el evento. */
export const analyticsBeforeSend = (event) => (isExcluded() ? null : event);

/** Ruta y ancla de entrada, tomadas al cargar el script (antes de que el menú cambie el #). */
const LANDING = safe(() => `${window.location.pathname}${window.location.hash}`.slice(0, 160), '/');

const HIGH_ENTROPY = ['platformVersion', 'model', 'fullVersionList'];

/** Client Hints (Chromium): distinguen Windows 10/11 y la versión real de macOS/Android. */
const clientHints = async () => {
  const data = navigator.userAgentData;
  if (!data) return undefined;
  const base = { platform: data.platform, mobile: data.mobile, brands: data.brands };
  if (typeof data.getHighEntropyValues !== 'function') return base;
  const timeout = new Promise((resolve) => setTimeout(() => resolve(base), 800));
  const full = data.getHighEntropyValues(HIGH_ENTROPY).then((v) => ({ ...base, ...v }), () => base);
  return Promise.race([full, timeout]);
};

/** `?ref=cv`, `?ref=linkedin`, `?ref=qr`… (código corto que pones en tus enlaces). */
const refParam = () => (new URLSearchParams(window.location.search).get('ref') || '').slice(0, 40);

const utmParams = () => {
  const p = new URLSearchParams(window.location.search);
  const utm = { source: p.get('utm_source') || '', medium: p.get('utm_medium') || '', campaign: p.get('utm_campaign') || '' };
  return utm.source || utm.medium || utm.campaign ? utm : undefined;
};

export const collectVisit = async ({ lang, theme }) => ({
  landingPath: LANDING,
  referrer: document.referrer || '',
  ref: refParam(),
  utm: utmParams(),
  uaData: await clientHints(),
  touch: navigator.maxTouchPoints || 0,
  brave: Boolean(navigator.brave),
  screen: `${window.screen.width}x${window.screen.height}`,
  viewport: `${window.innerWidth}x${window.innerHeight}`,
  dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
  tz: safe(() => Intl.DateTimeFormat().resolvedOptions().timeZone, ''),
  navLang: navigator.language || '',
  lang,
  theme,
  webdriver: navigator.webdriver === true,
});

let sent = false;

/** Envía la visita una sola vez por carga de página. No lanza nunca. */
export const trackVisit = async (prefs) => {
  if (sent || process.env.NODE_ENV !== 'production' || isExcluded()) return;
  sent = true;
  try {
    const body = JSON.stringify(await collectVisit(prefs));
    await fetch(VISIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Session': hasSession() ? 'true' : 'false' },
      body,
      keepalive: true,
      credentials: 'same-origin',
    });
  } catch {
    /* silencioso: la analítica nunca debe afectar al sitio */
  }
};

/** Programa el envío cuando la página terminó de cargar y el navegador está ocioso. */
export const scheduleVisit = (getPrefs) => {
  const run = () => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1200));
    idle(() => trackVisit(getPrefs()), { timeout: 4000 });
  };
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
};
