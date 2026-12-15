// Almacenamiento de la analítica de visitas: Vercel KV / Upstash Redis, con respaldo en memoria.
//
// Claves (prefijo pf:):
//   visits                  total histórico de vistas (se conserva la clave del contador anterior)
//   pf:uniques              visitantes únicos acumulados (1 por persona y día)
//   pf:contacts             mensajes enviados desde el formulario (conversión)
//   pf:day:YYYY-MM-DD       hash { views, uniques, contacts } — expira a los 40 días
//   pf:r:<dimensión>        hash de rankings (se cuentan visitantes únicos, no recargas)
//   pf:recent               lista con las últimas 25 visitas (sin IP)
//   pf:seen:<hash>          marca de visitante del día (TTL 24 h)
//   pf:alert:<hash>         freno anti-spam de la alerta a Telegram (TTL 60 min)
import { createClient } from "@vercel/kv";

export const DIMENSIONS = ["device", "os", "browser", "location", "country", "referrer", "lang"];
export const RECENT_MAX = 25;
const DAY_TTL = 40 * 86400;
const SEEN_TTL = 86400;
const ALERT_TTL = 3600;
const KV_TIMEOUT_MS = 2500;

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const kv = url && token ? createClient({ url, token }) : null;

const withTimeout = (promise) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("kv_timeout")), KV_TIMEOUT_MS))]);

/* ------------------------------ Respaldo en memoria ------------------------------ */
// Solo vive mientras la instancia de la función esté caliente: evita perder la visita si KV falla,
// pero no es persistente. El panel avisa cuando los datos vienen de aquí.
const mem = { counters: new Map(), hashes: new Map(), recent: [], expiring: new Map() };
const memIncr = (key, by = 1) => mem.counters.set(key, (mem.counters.get(key) || 0) + by).get(key);
const memHincr = (key, field, by = 1) => {
  const h = mem.hashes.get(key) || {};
  h[field] = (h[field] || 0) + by;
  mem.hashes.set(key, h);
};
const memSetNx = (key, ttlSec) => {
  const now = Date.now();
  const until = mem.expiring.get(key);
  if (until && until > now) return false;
  mem.expiring.set(key, now + ttlSec * 1000);
  return true;
};

const memRecord = ({ hash, day, dims, entry, wantAlert }) => {
  const isNew = memSetNx(`pf:seen:${hash}`, SEEN_TTL);
  const alert = wantAlert ? memSetNx(`pf:alert:${hash}`, ALERT_TTL) : false;
  const totalViews = memIncr("visits");
  memHincr(`pf:day:${day}`, "views");
  let totalUnique = mem.counters.get("pf:uniques") || 0;
  if (isNew) {
    totalUnique = memIncr("pf:uniques");
    memHincr(`pf:day:${day}`, "uniques");
    DIMENSIONS.forEach((d) => dims[d] && memHincr(`pf:r:${d}`, dims[d]));
  }
  const today = mem.hashes.get(`pf:day:${day}`) || {};
  mem.recent.unshift({ ...entry, visitorType: isNew ? "Nueva visita" : "Regreso hoy" });
  mem.recent.length = Math.min(mem.recent.length, RECENT_MAX);
  return { isNew, alert, totalViews, totalUnique, todayViews: today.views || 0, todayUnique: today.uniques || 0, backend: "memory" };
};

/* ---------------------------------- API pública ---------------------------------- */

/**
 * Registra una vista. `dims` son las etiquetas de cada ranking; `entry` es la fila de la bitácora.
 * Devuelve { isNew, alert, totalViews, totalUnique, backend }.
 */
export async function recordVisit({ hash, day, dims, entry, wantAlert }) {
  if (!kv) return memRecord({ hash, day, dims, entry, wantAlert });
  try {
    const first = kv.pipeline();
    first.set(`pf:seen:${hash}`, 1, { nx: true, ex: SEEN_TTL });
    first.incr("visits");
    first.hincrby(`pf:day:${day}`, "views", 1);
    first.expire(`pf:day:${day}`, DAY_TTL);
    // Sin webhook configurado no se consume el freno (la primera alerta llega en cuanto se configure).
    if (wantAlert) first.set(`pf:alert:${hash}`, 1, { nx: true, ex: ALERT_TTL });
    const [seen, totalViews, todayViews, , alertSet] = await withTimeout(first.exec());
    const isNew = seen === "OK";

    const second = kv.pipeline();
    if (isNew) {
      second.incr("pf:uniques");
      second.hincrby(`pf:day:${day}`, "uniques", 1);
      DIMENSIONS.forEach((d) => dims[d] && second.hincrby(`pf:r:${d}`, dims[d], 1));
    } else {
      second.get("pf:uniques");
      second.hget(`pf:day:${day}`, "uniques");
    }
    second.lpush("pf:recent", JSON.stringify({ ...entry, visitorType: isNew ? "Nueva visita" : "Regreso hoy" }));
    second.ltrim("pf:recent", 0, RECENT_MAX - 1);
    const out = await withTimeout(second.exec());
    return {
      isNew,
      alert: Boolean(wantAlert) && alertSet === "OK",
      totalViews: Number(totalViews) || 0,
      totalUnique: Number(out[0]) || 0,
      todayViews: Number(todayViews) || 0,
      todayUnique: Number(out[1]) || 0, // HINCRBY (nuevo) o HGET (regreso) del día
      backend: "kv",
    };
  } catch (error) {
    console.error("KV no disponible, se usa memoria:", error.message);
    return memRecord({ hash, day, dims, entry, wantAlert });
  }
}

/** Suma un contacto (conversión). Nunca lanza. */
export async function recordContact(day) {
  try {
    if (!kv) throw new Error("kv_not_configured");
    const p = kv.pipeline();
    p.incr("pf:contacts");
    p.hincrby(`pf:day:${day}`, "contacts", 1);
    p.expire(`pf:day:${day}`, DAY_TTL);
    await withTimeout(p.exec());
  } catch {
    memIncr("pf:contacts");
    memHincr(`pf:day:${day}`, "contacts");
  }
}

const parseRecent = (list) =>
  (list || [])
    .map((item) => {
      if (item && typeof item === "object") return item;
      try {
        return JSON.parse(item);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

/** Lee todo lo necesario para el panel. */
export async function readStats(days) {
  const fromMemory = () => ({
    backend: "memory",
    views: mem.counters.get("visits") || 0,
    uniques: mem.counters.get("pf:uniques") || 0,
    contacts: mem.counters.get("pf:contacts") || 0,
    days: days.map((d) => mem.hashes.get(`pf:day:${d}`) || {}),
    rankings: Object.fromEntries(DIMENSIONS.map((d) => [d, mem.hashes.get(`pf:r:${d}`) || {}])),
    recent: mem.recent,
  });
  if (!kv) return fromMemory();
  try {
    const p = kv.pipeline();
    p.get("visits");
    p.get("pf:uniques");
    p.get("pf:contacts");
    days.forEach((d) => p.hgetall(`pf:day:${d}`));
    DIMENSIONS.forEach((d) => p.hgetall(`pf:r:${d}`));
    p.lrange("pf:recent", 0, RECENT_MAX - 1);
    const out = await withTimeout(p.exec());
    const dayRows = out.slice(3, 3 + days.length);
    const rankRows = out.slice(3 + days.length, 3 + days.length + DIMENSIONS.length);
    return {
      backend: "kv",
      views: Number(out[0]) || 0,
      uniques: Number(out[1]) || 0,
      contacts: Number(out[2]) || 0,
      days: dayRows.map((r) => r || {}),
      rankings: Object.fromEntries(DIMENSIONS.map((d, i) => [d, rankRows[i] || {}])),
      recent: parseRecent(out[out.length - 1]),
    };
  } catch (error) {
    console.error("KV no disponible al leer estadísticas:", error.message);
    return fromMemory();
  }
}
