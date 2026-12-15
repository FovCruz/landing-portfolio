// Vercel Serverless Function: telemetría de visitas (capa 2) + alerta a n8n/Telegram (capa 3).
//
//   POST /api/visit             registra una vista (lo llama el sitio en segundo plano; siempre 204)
//   GET  /api/visit?mode=stats  estadísticas para el panel "Métricas" (requiere token de administrador)
//
// Variables de entorno:
//   KV_REST_API_URL / KV_REST_API_TOKEN   Vercel KV / Upstash Redis (Storage). Sin ellas, memoria.
//   N8N_VISIT_WEBHOOK_URL                 (opcional) webhook de n8n para avisar por Telegram.
//   N8N_WEBHOOK_SECRET                    (opcional) cabecera X-Webhook-Secret hacia n8n.
//   VISIT_HASH_SALT                       (opcional) sal del hash anónimo de visitante.
import { createHash } from "node:crypto";
import { chileDay, chileTimestamp, lastChileDays } from "./_lib/time.js";
import { detectBrowser, detectDevice, detectGeo, detectOS, detectSource, deviceSummary, isBot } from "./_lib/visitor.js";
import { DIMENSIONS, readStats, recordVisit } from "./_lib/store.js";
import { isAdminRequest } from "./_lib/adminAuth.js";

const SOURCE = "portfolio-fcruz-visit";
const WEBHOOK_TIMEOUT_MS = 2500;
const SALT = process.env.VISIT_HASH_SALT || "fcruz-portfolio-v1";

const readBody = (req) => {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
};
const str = (v, max = 80) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v, min, max) => (Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Number(v))) : 0);
const size = (v) => (/^\d{2,5}x\d{2,5}$/.test(String(v)) ? String(v) : "");
/** Ruta + hash con que entró, p. ej. "/" o "/#proyectos" (sin query: ref/utm van aparte). */
const landing = (v) => {
  const p = str(v, 160);
  return /^\/[^\s?]*(#\S*)?$/.test(p) ? p : "/";
};
const clientIp = (req) =>
  String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || String(req.headers["x-real-ip"] || "") || req.socket?.remoteAddress || "";

/** Client Hints saneadas (lo que manda navigator.userAgentData). */
const cleanHints = (h) => {
  if (!h || typeof h !== "object") return {};
  const list = (arr) =>
    Array.isArray(arr) ? arr.slice(0, 8).map((b) => ({ brand: str(b?.brand, 60), version: str(b?.version, 30) })) : undefined;
  return {
    platform: str(h.platform, 30),
    platformVersion: str(h.platformVersion, 20),
    mobile: h.mobile === true,
    model: str(h.model, 40),
    brands: list(h.brands),
    fullVersionList: list(h.fullVersionList),
  };
};

async function notifyWebhook(url, payload) {
  const headers = { "Content-Type": "application/json" };
  if (process.env.N8N_WEBHOOK_SECRET) headers["X-Webhook-Secret"] = process.env.N8N_WEBHOOK_SECRET;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });
    if (!res.ok) console.error("Webhook n8n de visitas respondió", res.status);
  } catch (error) {
    console.error("Webhook n8n de visitas falló:", error.message);
  }
}

async function track(req, res) {
  // Siempre 204: el cliente no espera nada y un error nunca debe notarse en el sitio.
  const done = () => res.status(204).end();
  try {
    const ua = String(req.headers["user-agent"] || "").slice(0, 512);
    const body = readBody(req);
    if (String(req.headers["x-admin-session"] || "").toLowerCase() === "true") return done();
    if (isBot(ua, body)) return done();

    const hints = cleanHints(body.uaData);
    const touch = num(body.touch, 0, 20);
    const now = new Date();
    const day = chileDay(now);
    const { iso: timestamp, display: timestampText } = chileTimestamp(now);
    const geo = detectGeo(req);
    const utm = { source: str(body.utm?.source), medium: str(body.utm?.medium), campaign: str(body.utm?.campaign) };
    const { referrer, sourceLabel, referrerDetail, referrerUrl } = detectSource({
      rawReferrer: str(body.referrer, 600),
      ref: str(body.ref, 40),
      utm,
      ua,
      ownHost: String(req.headers.host || ""),
    });
    const landingPath = landing(body.landingPath || body.path);
    const deviceType = detectDevice(ua, hints, touch);
    const os = detectOS(ua, hints, touch);
    const browser = detectBrowser(ua, hints, body);
    const summary = deviceSummary(deviceType, os, browser);
    const lang = body.lang === "en" ? "en" : "es";
    const theme = body.theme === "light" ? "light" : "dark";
    const screen = size(body.screen);
    const viewport = size(body.viewport);
    const dpr = num(body.dpr, 0, 8);
    const timezone = str(body.tz, 60);
    const navLang = str(body.navLang, 20);

    // Hash anónimo por persona y día: no se guarda la IP en ninguna parte.
    const hash = createHash("sha256").update(`${clientIp(req)}|${ua}|${day}|${SALT}`).digest("hex").slice(0, 32);

    const entry = {
      t: timestamp,
      location: geo.location,
      deviceType,
      os,
      browser,
      deviceSummary: summary,
      model: hints.model || "",
      screen,
      viewport,
      dpr,
      timezone,
      referrer: sourceLabel,
      referrerCategory: referrer,
      referrerDetail,
      referrerUrl,
      landingPath,
      utm: utm.source || utm.medium || utm.campaign ? utm : undefined,
      navLang,
      lang,
      theme,
      asn: geo.asn,
    };
    const dims = {
      device: deviceType,
      os: os.replace(/ \d.*$/, "").replace("Windows 10/11", "Windows"),
      browser: browser.replace(/ \d.*$/, ""),
      location: geo.place,
      country: `${geo.flag} ${geo.country}`,
      referrer: sourceLabel,
      lang: lang.toUpperCase(),
    };

    const webhookUrl = process.env.N8N_VISIT_WEBHOOK_URL;
    const result = await recordVisit({ hash, day, dims, entry, wantAlert: Boolean(webhookUrl) });

    if (webhookUrl && result.alert) {
      // Se espera (máx. 2,5 s) para que la función no termine antes de enviarlo; el visitante no espera.
      await notifyWebhook(webhookUrl, {
        source: SOURCE,
        visitorType: result.isNew ? "Nueva visita" : "Regreso hoy",
        location: geo.location,
        city: geo.city,
        region: geo.region,
        country: geo.country,
        asn: geo.asn,
        deviceSummary: summary,
        deviceType,
        os,
        browser,
        model: hints.model || "",
        screen,
        viewport,
        dpr,
        timezone,
        sourceLabel,
        referrer,
        referrerDetail,
        referrerUrl,
        landingPath,
        utm,
        navLang,
        lang,
        theme,
        timestamp,
        timestampText,
        todayUnique: result.todayUnique,
        todayViews: result.todayViews,
        totalUnique: result.totalUnique,
        totalViews: result.totalViews,
      });
    }
  } catch (error) {
    console.error("Error registrando la visita:", error);
  }
  return done();
}

const ranking = (hash, top = 8) =>
  Object.entries(hash || {})
    .map(([label, count]) => ({ label, count: Number(count) || 0 }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, top);

async function stats(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!(await isAdminRequest(req))) return res.status(401).json({ error: "unauthorized" });

  const days = lastChileDays(14);
  const raw = await readStats(days);
  const series = days.map((date, i) => ({
    date,
    views: Number(raw.days[i]?.views) || 0,
    uniques: Number(raw.days[i]?.uniques) || 0,
    contacts: Number(raw.days[i]?.contacts) || 0,
  }));
  const sum = (rows, key) => rows.reduce((acc, r) => acc + r[key], 0);
  const last7 = series.slice(-7);
  const today = series[series.length - 1];

  return res.status(200).json({
    backend: raw.backend,
    generatedAt: chileTimestamp().iso,
    totals: {
      views: raw.views,
      uniques: raw.uniques,
      contacts: raw.contacts,
      conversion: raw.uniques ? raw.contacts / raw.uniques : 0,
    },
    today: { views: today.views, uniques: today.uniques, contacts: today.contacts },
    last7: { views: sum(last7, "views"), uniques: sum(last7, "uniques"), contacts: sum(last7, "contacts") },
    series,
    rankings: Object.fromEntries(DIMENSIONS.map((d) => [d, ranking(raw.rankings[d])])),
    recent: raw.recent,
  });
}

export default async function handler(req, res) {
  if (req.method === "POST") return track(req, res);
  if (req.method === "GET" && req.query?.mode === "stats") return stats(req, res);
  res.setHeader("Allow", "POST, GET");
  return res.status(405).json({ error: "method_not_allowed" });
}
