/**
 * Sesión del modo administrador (solo sessionStorage: se borra al cerrar la pestaña).
 * Archivo mínimo porque lo importa el bundle público (src/Root.jsx) para decidir si cargar el editor.
 */
export const ADMIN_PATH = '/login_admin';
const SESSION_KEY = 'kd-admin-session';
const TOKEN_KEY = 'kd-admin-gh-token';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const storage = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

export const isAdminPath = (path) => path.replace(/\/+$/, '').toLowerCase() === ADMIN_PATH;

export const readSession = () => {
  try {
    const raw = JSON.parse(storage()?.getItem(SESSION_KEY) || 'null');
    if (!raw || Date.now() - raw.at > SESSION_TTL_MS) return null;
    return raw;
  } catch {
    return null;
  }
};

export const hasSession = () => Boolean(readSession());

export const startSession = (user) => storage()?.setItem(SESSION_KEY, JSON.stringify({ user, at: Date.now() }));

export const getToken = () => storage()?.getItem(TOKEN_KEY) || '';
export const setToken = (token) => (token ? storage()?.setItem(TOKEN_KEY, token) : storage()?.removeItem(TOKEN_KEY));

export const endSession = () => {
  storage()?.removeItem(SESSION_KEY);
  storage()?.removeItem(TOKEN_KEY);
};
