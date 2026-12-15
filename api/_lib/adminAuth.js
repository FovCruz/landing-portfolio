// Autorización del panel de métricas: el mismo token de GitHub que usa el modo administrador para
// publicar. Se valida contra la API de GitHub (debe poder escribir en el repositorio) y el resultado
// se recuerda 10 minutos por instancia, guardando solo el hash del token.
import { createHash } from "node:crypto";

const REPO = process.env.ADMIN_REPO || process.env.REACT_APP_ADMIN_REPO || "FovCruz/landing-portfolio";
const CACHE_MS = 10 * 60 * 1000;
const cache = new Map(); // sha256(token) → expiración

export async function isAdminRequest(req) {
  const auth = String(req.headers.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || token.length > 400) return false;

  const key = createHash("sha256").update(token).digest("hex");
  const until = cache.get(key);
  if (until && until > Date.now()) return true;

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "User-Agent": "landing-portfolio-metrics",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return false;
    const repo = await res.json();
    if (!repo.permissions || repo.permissions.push !== true) return false;
    cache.set(key, Date.now() + CACHE_MS);
    return true;
  } catch (error) {
    console.error("No se pudo validar el token con GitHub:", error.message);
    return false;
  }
}
