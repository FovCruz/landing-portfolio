/**
 * Acceso a los datos del portafolio.
 * - El contenido editable vive en ./content.js (lo publica el modo administrador /login_admin).
 * - Este módulo expone el contenido por defecto + utilidades puras (pick, logoFor).
 * - Lo consume también scripts/generate-cv.mjs: NO importar React, assets ni process.env aquí.
 *
 * En la app, los componentes leen el contenido vía useContent() (src/context/ContentContext.jsx),
 * que en modo edición devuelve el borrador en lugar de estos valores por defecto.
 */
import content from './content.js';

export const pick = (value, lang = 'es') => {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return value;
  return value[lang] ?? value.es ?? '';
};

export const defaultContent = content;
export const {
  profile,
  contact,
  channels,
  cvFiles,
  projectCategories,
  projects,
  experience,
  skillAreas,
  education,
  techTicker,
} = content;

/** Sin URL pública (sitio o repositorio) o marcado como privado: se presenta como caso técnico. */
export const isPrivateCase = (project) => Boolean(project.private) || (!project.links?.live && !project.links?.repo);

/** Palabra clave (inicio del texto del ítem, en minúsculas) → slug del logo. Sin coincidencia: icono genérico. */
const LOGO_KEYWORDS = [
  ['aws', 'amazonwebservices'], ['hetzner', 'hetzner'], ['linode', 'linode'], ['linux', 'linux'], ['docker', 'docker'],
  ['nginx', 'nginx'], ['apache', 'apache'], ['cloudflare', 'cloudflare'], ['ssl', 'letsencrypt'], ['hardening', null],
  ['ci/cd', 'githubactions'], ['n8n', 'n8n'], ['uipath', 'uipath'], ['ocr', 'python'], ['rag', 'postgresql'],
  ['google gemini', 'googlegemini'], ['claude', 'claude'], ['resend', 'resend'], ['power automate', 'powerautomate'],
  ['power bi', 'powerbi'], ['python', 'python'], ['php', 'php'], ['jwt', 'jsonwebtokens'], ['postgresql', 'postgresql'],
  ['sql server', 'microsoftsqlserver'], ['oracle', 'oracle'], ['mysql', 'mysql'], ['react', 'react'], ['next.js', 'nextdotjs'],
  ['vue', 'vuedotjs'], ['javascript', 'javascript'], ['typescript', 'typescript'], ['html', 'html5'], ['css3', 'css'],
  ['tailwind', 'tailwindcss'], ['bootstrap', 'bootstrap'], ['figma', 'figma'], ['itsm', 'jira'], ['bookstack', 'bookstack'],
  ['odoo', 'odoo'], ['gotenberg', null], ['apis restful', 'postman'],
];

export const logoFor = (item) => {
  if (item && typeof item === 'object' && 'logo' in item) return item.logo || null;
  const text = pick(item, 'es').toLowerCase();
  const hit = LOGO_KEYWORDS.find(([key]) => text.startsWith(key));
  return hit ? hit[1] : null;
};
