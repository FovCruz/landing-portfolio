/**
 * Autenticación del modo administrador — sin credenciales en el código fuente.
 *
 * Variables de entorno (Vercel → Settings → Environment Variables, se incrustan en el build):
 *   REACT_APP_ADMIN_USER_HASH  SHA-256 (hex) del usuario/email en minúsculas   (o REACT_APP_ADMIN_USER en claro)
 *   REACT_APP_ADMIN_PASS_HASH  SHA-256 (hex) de la contraseña
 *
 * Modos:
 *   'env'        → usuario + contraseña validados contra los hashes; el token de GitHub es opcional
 *                  al entrar (se puede pegar después, al publicar).
 *   'dev'        → solo en `npm start` sin variables: usuario `admin` / contraseña `admin` (fallback local).
 *   'token-only' → producción sin variables: se exige un token de GitHub con permiso de escritura.
 *
 * Importante: esta puerta es del lado del cliente (los hashes viajan en el bundle). La seguridad real
 * de la publicación es el token de GitHub: sin un token con "Contents: Read and write" sobre el repo
 * nadie puede modificar el sitio publicado. Usa una contraseña larga (frase de 4+ palabras).
 */
import { verifyToken } from './github';

const ENV = {
  userHash: (process.env.REACT_APP_ADMIN_USER_HASH || '').trim().toLowerCase(),
  user: (process.env.REACT_APP_ADMIN_USER || '').trim().toLowerCase(),
  passHash: (process.env.REACT_APP_ADMIN_PASS_HASH || '').trim().toLowerCase(),
};
const IS_DEV = process.env.NODE_ENV !== 'production';
export const DEV_CREDENTIALS = { user: 'admin', pass: 'admin' };

export const authMode = () => {
  if (ENV.passHash && (ENV.userHash || ENV.user)) return 'env';
  return IS_DEV ? 'dev' : 'token-only';
};

export const sha256 = async (text) => {
  const data = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

/** Comparación sin cortocircuito (evita filtrar por tiempos cuál de los dos falló). */
const safeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const checkCredentials = async (user, pass) => {
  const u = user.trim().toLowerCase();
  const mode = authMode();
  if (mode === 'dev') return u === DEV_CREDENTIALS.user && pass === DEV_CREDENTIALS.pass;
  if (mode !== 'env') return false;
  const [uHash, pHash] = await Promise.all([sha256(u), sha256(pass)]);
  const userOk = ENV.userHash ? safeEqual(uHash, ENV.userHash) : safeEqual(u, ENV.user);
  const passOk = safeEqual(pHash, ENV.passHash);
  return userOk && passOk;
};

/* Freno simple a intentos repetidos (por pestaña). */
const ATTEMPTS_KEY = 'kd-admin-attempts';
const MAX_ATTEMPTS = 5;
const LOCK_MS = 60 * 1000;

const readAttempts = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ATTEMPTS_KEY) || '{"n":0,"until":0}');
  } catch {
    return { n: 0, until: 0 };
  }
};
const writeAttempts = (v) => {
  try {
    sessionStorage.setItem(ATTEMPTS_KEY, JSON.stringify(v));
  } catch {
    /* sin almacenamiento */
  }
};

export const lockRemaining = () => Math.max(0, readAttempts().until - Date.now());

/**
 * Valida el acceso. Devuelve { user, token } o lanza un Error con un mensaje para mostrar.
 */
export const login = async ({ user, pass, token }) => {
  const wait = lockRemaining();
  if (wait > 0) throw new Error(`Demasiados intentos. Espera ${Math.ceil(wait / 1000)} s.`);

  const mode = authMode();
  const cleanToken = (token || '').trim();
  let ok = false;
  let who = user.trim();

  if (mode === 'token-only' || (!user && !pass && cleanToken)) {
    if (!cleanToken) throw new Error('Este despliegue no tiene credenciales configuradas: ingresa tu token de GitHub.');
    const repo = await verifyToken(cleanToken).catch((e) => {
      throw new Error(`Token rechazado por GitHub (${e.message}).`);
    });
    ok = true;
    who = repo.owner?.login || 'github';
  } else {
    ok = await checkCredentials(user, pass);
    if (ok && cleanToken) {
      await verifyToken(cleanToken).catch((e) => {
        throw new Error(`Credenciales correctas, pero el token fue rechazado (${e.message}).`);
      });
    }
  }

  if (!ok) {
    const a = readAttempts();
    const n = a.n + 1;
    writeAttempts(n >= MAX_ATTEMPTS ? { n: 0, until: Date.now() + LOCK_MS } : { n, until: 0 });
    throw new Error('Usuario o contraseña incorrectos.');
  }
  writeAttempts({ n: 0, until: 0 });
  return { user: who, token: cleanToken };
};
