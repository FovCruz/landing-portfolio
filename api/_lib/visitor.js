// Interpretación del visitante: dispositivo, SO, navegador, ubicación, origen y filtro de bots.
// Combina la cabecera User-Agent (servidor), las Client Hints que envía el navegador y las
// cabeceras geográficas del Edge de Vercel. No guarda ni devuelve la IP.

const BOT_RE =
  /bot|crawl|spider|slurp|headless|vercel|lighthouse|uptimerobot|pingdom|statuscake|monitor|preview|facebookexternalhit|embedly|quora link|outbrain|pinterest|bitlybot|curl|wget|python-requests|python-urllib|httpx|axios|node-fetch|undici|go-http-client|java\/|okhttp|libwww|phantomjs|puppeteer|playwright|selenium|chrome-lighthouse|gtmetrix|scrapy|semrush|ahrefs|mj12|dotbot|petalbot|bytespider|gptbot|claudebot|ccbot/i;

/** true si la petición viene de un bot, crawler o navegador automatizado. */
export const isBot = (ua, body = {}) => !ua || ua.length < 12 || BOT_RE.test(ua) || body.webdriver === true;

const major = (v) => String(v || "").split(".")[0];
const minorVer = (v) => {
  const [a, b] = String(v || "").split(".");
  return b && b !== "0" ? `${a}.${b}` : a;
};

/** Tipo de dispositivo: "Teléfono Móvil" | "Tablet" | "PC / Desktop". */
export const detectDevice = (ua, hints = {}, touch = 0) => {
  if (/iPad|Tablet|PlayBook|Silk|Kindle/i.test(ua)) return "Tablet";
  if (/Macintosh/i.test(ua) && touch > 1) return "Tablet"; // iPadOS en modo escritorio
  if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return "Tablet";
  if (hints.mobile === true || /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return "Teléfono Móvil";
  return "PC / Desktop";
};

/** Sistema operativo con versión, usando Client Hints cuando existen (Windows 10 vs 11, macOS real). */
export const detectOS = (ua, hints = {}, touch = 0) => {
  const platform = hints.platform || "";
  const pv = hints.platformVersion || "";
  let m;
  if ((m = ua.match(/iPhone OS (\d+)[_.](\d+)/i))) return `iOS ${m[1]}${m[2] !== "0" ? `.${m[2]}` : ""}`;
  if (/iPad/i.test(ua) && (m = ua.match(/CPU OS (\d+)[_.](\d+)/i))) return `iPadOS ${m[1]}${m[2] !== "0" ? `.${m[2]}` : ""}`;
  if (/Macintosh/i.test(ua) && touch > 1) {
    const v = ua.match(/Version\/(\d+(?:\.\d+)?)/);
    return v ? `iPadOS ${v[1]}` : "iPadOS";
  }
  if (platform === "Android" && pv) return `Android ${minorVer(pv)}`;
  if ((m = ua.match(/Android (\d+(?:\.\d+)?)/i))) return `Android ${m[1]}`;
  if (/Android/i.test(ua)) return "Android";
  if (platform === "Windows" && pv) {
    const n = Number(major(pv));
    if (n >= 13) return "Windows 11";
    if (n > 0) return "Windows 10";
  }
  if ((m = ua.match(/Windows NT (\d+\.\d+)/i))) {
    return { "10.0": "Windows 10/11", "6.3": "Windows 8.1", "6.2": "Windows 8", "6.1": "Windows 7" }[m[1]] || "Windows";
  }
  if (/Windows/i.test(ua)) return "Windows";
  if (platform === "macOS" && pv) return `macOS ${minorVer(pv)}`;
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS"; // el UA congela 10_15_7: sin Client Hints no hay versión fiable
  if (/CrOS/i.test(ua) || platform === "Chrome OS" || platform === "ChromeOS") return "ChromeOS";
  if (/Linux|X11/i.test(ua) || platform === "Linux") return "Linux";
  return platform || "Otro";
};

const brandVersion = (hints, name) => {
  const list = hints.fullVersionList || hints.brands || [];
  const hit = list.find((b) => b && b.brand === name);
  return hit ? major(hit.version) : "";
};

/** Navegador con versión mayor; detecta los navegadores in-app más comunes. */
export const detectBrowser = (ua, hints = {}, body = {}) => {
  const mobile = /Mobi|iPhone|iPod|Android/i.test(ua);
  const withV = (name, v) => (v ? `${name} ${v}` : name);
  let m;
  if (/LinkedInApp/i.test(ua)) return "LinkedIn App";
  if (/Instagram/i.test(ua)) return "Instagram App";
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return "Facebook App";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  if (/Telegram/i.test(ua)) return "Telegram";
  if (/\bLine\//i.test(ua)) return "LINE";
  if ((m = ua.match(/EdgiOS\/(\d+)/))) return withV("Edge Mobile", m[1]);
  if ((m = ua.match(/EdgA?\/(\d+)/))) return withV(mobile ? "Edge Mobile" : "Edge", m[1]);
  if ((m = ua.match(/(?:OPR|OPiOS|Opera)\/(\d+)/))) return withV("Opera", m[1]);
  if ((m = ua.match(/SamsungBrowser\/(\d+)/))) return withV("Samsung Internet", m[1]);
  if (body.brave === true || brandVersion(hints, "Brave")) return withV("Brave", brandVersion(hints, "Brave") || (ua.match(/Chrome\/(\d+)/) || [])[1]);
  if ((m = ua.match(/(?:Firefox|FxiOS)\/(\d+)/))) return withV(mobile ? "Firefox Mobile" : "Firefox", m[1]);
  if ((m = ua.match(/CriOS\/(\d+)/))) return withV("Chrome Mobile", m[1]);
  if ((m = ua.match(/Chrome\/(\d+)/))) {
    if (/; wv\)/.test(ua)) return withV("Android WebView", m[1]);
    return withV(mobile ? "Chrome Mobile" : "Chrome", brandVersion(hints, "Google Chrome") || m[1]);
  }
  if (/Safari/i.test(ua) && (m = ua.match(/Version\/(\d+(?:\.\d+)?)/))) return withV(mobile ? "Safari Mobile" : "Safari", m[1]);
  if (/AppleWebKit/i.test(ua) && /iPhone|iPad/i.test(ua)) return "Safari (WebView)";
  return "Otro";
};

/* --------------------------------- Ubicación --------------------------------- */
const header = (req, name) => {
  const v = req.headers[name];
  return Array.isArray(v) ? v[0] : v || "";
};
const decode = (v) => {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};
const flagOf = (cc) =>
  /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "🌐";
const countryName = (cc) => {
  try {
    return new Intl.DisplayNames(["es"], { type: "region" }).of(cc) || cc;
  } catch {
    return cc;
  }
};

/** Geo desde las cabeceras del Edge de Vercel (no existen en local). */
export const detectGeo = (req) => {
  const cc = header(req, "x-vercel-ip-country").toUpperCase();
  const city = decode(header(req, "x-vercel-ip-city"));
  const region = decode(header(req, "x-vercel-ip-country-region"));
  const asn = header(req, "x-vercel-ip-as-number");
  const asOrg = decode(header(req, "x-vercel-ip-as-name") || header(req, "x-vercel-ip-org"));
  if (!cc) return { flag: "🌐", country: "Desconocido", countryCode: "", city: "", region: "", location: "🌐 Ubicación desconocida", place: "🌐 Desconocida", asn: "" };
  const country = countryName(cc);
  const flag = flagOf(cc);
  const location = `${flag} ${[city, region, country].filter(Boolean).join(", ")}`;
  const place = `${flag} ${[city, country].filter(Boolean).join(", ")}`; // ranking por ciudad
  return { flag, country, countryCode: cc, city, region, location, place, asn: [asn && `AS${asn}`, asOrg].filter(Boolean).join(" · ") };
};

/* ---------------------------------- Origen ----------------------------------- */
// Cada origen tiene una categoría corta (`referrer`, para agrupar) y una etiqueta lista para leer
// (`sourceLabel`, la que se muestra en Telegram, el panel y los rankings).
export const DIRECT_LABEL = "Acceso directo (URL / Marcador)";

/** Parámetros cortos `?ref=` y valores de `utm_source` (palabra suelta, no dominio). */
const REF_CODES = [
  [/^(cv|pdf|resume|curriculum|curr[ií]culum)$/i, "CV", "Currículum PDF (CV)"],
  [/^(linkedin|li|lnkd|linkedin-profile|perfil-linkedin)$/i, "LinkedIn", "Perfil LinkedIn"],
  [/^(whatsapp|wa|wsp)$/i, "WhatsApp", "WhatsApp"],
  [/^(telegram|tg)$/i, "Telegram", "Telegram"],
  [/^qr$/i, "QR", "Código QR"],
  [/^(github|gh)$/i, "GitHub", "GitHub"],
  [/^(email|mail|correo|gmail|outlook|firma|signature)$/i, "Correo", "Correo electrónico"],
  [/^(krondata|kd)$/i, "Krondata", "Sitio Krondata"],
  [/^(instagram|ig)$/i, "Redes sociales", "Instagram"],
  [/^(facebook|fb)$/i, "Redes sociales", "Facebook"],
  [/^(twitter|x)$/i, "Redes sociales", "X / Twitter"],
  [/^(google)$/i, "Google", "Google"],
  [/^(computrabajo|laborum|bumeran|indeed|getonbrd|chiletrabajos|trabajando)$/i, "Portales de empleo", null],
];

/** Dominios de referencia conocidos (se evalúan en orden: lo más específico primero). */
const HOSTS = [
  [/(^|\.)mail\.google\.com$/i, "Correo", "Gmail"],
  [/(^|\.)(outlook\.live\.com|outlook\.office(365)?\.com|outlook\.com)$/i, "Correo", "Outlook"],
  [/(^|\.)mail\.yahoo\.com$/i, "Correo", "Yahoo Mail"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/i, "LinkedIn", "LinkedIn"],
  [/(^|\.)(github\.com|github\.io)$/i, "GitHub", "GitHub"],
  [/(^|\.)google\.[a-z.]+$/i, "Google", "Google Search"],
  [/(^|\.)bing\.com$/i, "Buscadores", "Bing"],
  [/(^|\.)duckduckgo\.com$/i, "Buscadores", "DuckDuckGo"],
  [/(^|\.)(search\.)?yahoo\.com$/i, "Buscadores", "Yahoo Search"],
  [/(^|\.)ecosia\.org$/i, "Buscadores", "Ecosia"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/i, "IA", "ChatGPT"],
  [/(^|\.)perplexity\.ai$/i, "IA", "Perplexity"],
  [/(^|\.)(claude\.ai)$/i, "IA", "Claude"],
  [/(^|\.)(gemini\.google\.com)$/i, "IA", "Gemini"],
  [/(^|\.)(web\.whatsapp\.com|wa\.me|whatsapp\.com)$/i, "WhatsApp", "WhatsApp Web"],
  [/(^|\.)(t\.me|web\.telegram\.org|telegram\.org)$/i, "Telegram", "Telegram"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/i, "Redes sociales", "X / Twitter"],
  [/(^|\.)(facebook\.com|fb\.me|fb\.com)$/i, "Redes sociales", "Facebook"],
  [/(^|\.)instagram\.com$/i, "Redes sociales", "Instagram"],
  [/(^|\.)(youtube\.com|youtu\.be)$/i, "Redes sociales", "YouTube"],
  [/(^|\.)krondata\.cl$/i, "Krondata", "Sitio Krondata"],
  [/(^|\.)(computrabajo\.[a-z.]+|laborum\.cl|bumeran\.[a-z.]+|indeed\.com|getonbrd\.com|chiletrabajos\.cl|trabajando\.cl)$/i, "Portales de empleo", null],
];

/** Navegadores internos de apps (el referrer suele llegar vacío al abrir un enlace desde ellas). */
const IN_APP = [
  [/WhatsApp/i, "WhatsApp", "WhatsApp (App móvil)"],
  [/Telegram/i, "Telegram", "Telegram (App móvil)"],
  [/LinkedInApp/i, "LinkedIn", "LinkedIn (App móvil)"],
  [/Instagram/i, "Redes sociales", "Instagram (App móvil)"],
  [/FBAN|FBAV|FB_IAB|FBIOS/i, "Redes sociales", "Facebook (App móvil)"],
  [/Gmail|GoogleMail/i, "Correo", "Gmail (App móvil)"],
];

const match = (list, text) => list.find(([re]) => re.test(text));
const cleanCode = (v) => String(v || "").trim().toLowerCase().slice(0, 40);

/**
 * Determina el origen de la visita, en este orden de prioridad:
 *   1. `?ref=` corto (lo pones tú en el CV, LinkedIn, firma de correo…)
 *   2. `utm_source` (+ medium / campaign)
 *   3. `document.referrer` (dominio conocido o "desde dominio.cl")
 *   4. navegador interno de una app (WhatsApp, Telegram, LinkedIn, Instagram, Facebook, Gmail)
 *   5. sin nada de lo anterior → acceso directo
 * Devuelve { referrer, sourceLabel, referrerDetail, referrerUrl }.
 */
export const detectSource = ({ rawReferrer = "", ref = "", utm = {}, ua = "", ownHost = "" }) => {
  let host = "";
  let referrerUrl = "";
  try {
    if (rawReferrer) {
      const u = new URL(rawReferrer);
      if (u.protocol === "http:" || u.protocol === "https:") {
        host = u.hostname.toLowerCase().replace(/^www\./, "");
        referrerUrl = u.href.slice(0, 500);
      }
    }
  } catch {
    /* referrer inválido */
  }
  const own = ownHost.toLowerCase().replace(/^www\./, "").replace(/:\d+$/, "");
  const external = host && host !== own;
  const viaHost = external ? ` · vía ${host}` : "";

  const code = cleanCode(ref);
  if (code) {
    const hit = match(REF_CODES, code);
    return {
      referrer: hit ? hit[1] : "Enlace con ?ref",
      sourceLabel: hit ? hit[2] || `Portal de empleo (${code})` : `Enlace ?ref=${code}`,
      referrerDetail: `ref=${code}${viaHost}`,
      referrerUrl: external ? referrerUrl : "",
    };
  }

  const utmSource = cleanCode(utm.source);
  if (utmSource) {
    const hit = match(REF_CODES, utmSource);
    const extra = [utm.medium, utm.campaign].filter(Boolean).join(" / ");
    return {
      referrer: hit ? hit[1] : "Campaña",
      sourceLabel: hit ? hit[2] || `Portal de empleo (${utmSource})` : `Campaña ${utmSource}`,
      referrerDetail: `utm: ${utmSource}${extra ? ` / ${extra}` : ""}${viaHost}`,
      referrerUrl: external ? referrerUrl : "",
    };
  }

  if (external) {
    const hit = match(HOSTS, host);
    return {
      referrer: hit ? hit[1] : "Sitio externo",
      sourceLabel: hit ? hit[2] || `Portal de empleo (${host})` : `desde ${host}`,
      referrerDetail: host,
      referrerUrl,
    };
  }

  const app = match(IN_APP, ua);
  if (app) return { referrer: app[1], sourceLabel: app[2], referrerDetail: "Navegador interno de la app (sin referrer)", referrerUrl: "" };

  return {
    referrer: "Directo",
    sourceLabel: DIRECT_LABEL,
    referrerDetail: host ? "Recarga o navegación dentro del sitio" : "Sin referrer ni parámetros",
    referrerUrl: "",
  };
};

/** Resumen legible: "Teléfono Móvil · Android 15 · Chrome" / "PC Desktop · Windows 11 · Edge". */
export const deviceSummary = (deviceType, os, browser) =>
  [deviceType.replace("PC / Desktop", "PC Desktop"), os, browser.replace(/ \d[\d.]*$/, "").replace(/ Mobile$/, "")].join(" · ");
