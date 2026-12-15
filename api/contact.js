// Vercel Serverless Function: formulario de contacto → Resend (+ webhook n8n opcional).
//
// Variables de entorno (Vercel → Settings → Environment Variables):
//   RESEND_API_KEY           (obligatoria) API key de Resend.
//   CONTACT_FROM_EMAIL       (opcional) remitente verificado en Resend.
//   CONTACT_TO_EMAIL         (opcional) bandeja que recibe los mensajes.
//   N8N_CONTACT_WEBHOOK_URL  (opcional) webhook de n8n para avisar por Telegram, etc.
//   N8N_WEBHOOK_SECRET       (opcional) se envía en la cabecera X-Webhook-Secret al webhook.

const DEFAULT_FROM = "Portafolio Fabian Cruz <portafolio@krondata.cl>";
const DEFAULT_TO = "fov.cruz@gmail.com";
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const LIMITS = { name: 120, email: 254, message: 5000 };
const WEBHOOK_TIMEOUT_MS = 3000;
const SOURCE = "portfolio-fcruz";
const TIME_ZONE = "America/Santiago";

/** Fecha/hora en Chile: ISO 8601 con desfase real (-03:00 / -04:00) + texto legible para Telegram. */
const chileTimestamp = (date = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
      timeZoneName: "longOffset",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  const offset = (parts.timeZoneName || "GMT-03:00").replace("GMT", "") || "+00:00";
  const iso = `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;
  const display = new Intl.DateTimeFormat("es-CL", { timeZone: TIME_ZONE, dateStyle: "long", timeStyle: "short" }).format(date);
  return { iso, display };
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Vercel ya parsea JSON en req.body; se cubre también el caso de string o body vacío.
const readBody = (req) => {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return {};
};

const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

async function notifyWebhook(url, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);
  const headers = { "Content-Type": "application/json" };
  if (process.env.N8N_WEBHOOK_SECRET) headers["X-Webhook-Secret"] = process.env.N8N_WEBHOOK_SECRET;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) console.error("Webhook n8n respondió", response.status);
  } catch (error) {
    console.error("Webhook n8n de contacto falló:", error.message);
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const body = readBody(req);
  if (!body) return res.status(400).json({ error: "invalid_json" });

  // Honeypot: un humano nunca ve ni completa este campo. Se responde "ok" para no dar pistas al bot.
  if (clean(body.website, 200) || clean(body.company, 200)) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(body.name, LIMITS.name).replace(/[\r\n]+/g, " ");
  const email = clean(body.email, LIMITS.email);
  const message = clean(body.message, LIMITS.message);
  const lang = body.lang === "en" ? "en" : "es";

  const fields = {};
  if (!name) fields.name = "required";
  if (!email) fields.email = "required";
  else if (!EMAIL_RE.test(email)) fields.email = "invalid";
  if (!message) fields.message = "required";
  if (Object.keys(fields).length) return res.status(400).json({ error: "validation", fields });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY no está configurada.");
    return res.status(500).json({ error: "not_configured" });
  }

  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM;
  const to = (process.env.CONTACT_TO_EMAIL || DEFAULT_TO)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const now = new Date();
  const { iso: timestamp, display: timestampText } = chileTimestamp(now);

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1f2937">
      <h2 style="margin:0 0 16px;font-weight:400">Nuevo mensaje desde el portafolio</h2>
      <p style="margin:0"><strong>Nombre:</strong> ${escapeHtml(name)}</p>
      <p style="margin:0"><strong>Correo:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <p style="margin:0"><strong>Idioma:</strong> ${lang.toUpperCase()}</p>
      <p style="margin:0 0 16px"><strong>Fecha:</strong> ${escapeHtml(timestampText)} (hora de Chile)</p>
      <div style="white-space:pre-wrap;border-left:3px solid #d4af37;padding:8px 16px;background:#faf7f2">${escapeHtml(message)}</div>
      <p style="margin-top:24px;font-size:12px;color:#6b7280">Responde directamente a este correo para contestarle a ${escapeHtml(name)}.</p>
    </div>`;
  const text = `Nuevo mensaje desde el portafolio\n\nNombre: ${name}\nCorreo: ${email}\nIdioma: ${lang.toUpperCase()}\nFecha: ${timestampText} (hora de Chile)\n\n${message}\n`;

  const webhookUrl = process.env.N8N_CONTACT_WEBHOOK_URL;
  const webhook = webhookUrl
    ? notifyWebhook(webhookUrl, {
        source: SOURCE,
        name,
        email,
        message,
        lang,
        timestamp, // ISO 8601 en hora de Chile, p. ej. 2026-12-15T10:32:04-03:00
        timestampText, // legible, p. ej. "15 de diciembre de 2026, 10:32"
        timestampUtc: now.toISOString(),
      })
    : Promise.resolve();

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        reply_to: email,
        subject: `Portafolio · Nuevo mensaje de ${name}`,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Resend respondió", response.status, detail.slice(0, 500));
      await webhook;
      return res.status(502).json({ error: "send_failed" });
    }

    const data = await response.json().catch(() => ({}));
    // Se espera al webhook (con timeout) para que la función no termine antes de enviarlo.
    await webhook;
    return res.status(200).json({ ok: true, id: data.id });
  } catch (error) {
    console.error("Error enviando el contacto:", error);
    await webhook;
    return res.status(502).json({ error: "send_failed" });
  }
}
