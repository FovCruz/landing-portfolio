#!/usr/bin/env node
/**
 * Genera el CV maestro en PDF (ES y EN) a partir de src/data/portfolioData.js.
 *
 *   npm run cv
 *
 * Flujo: datos → HTML A4 (ATS-friendly, una columna) → PDF con Chrome/Edge headless.
 * Salida: public/cv/Fabian-Valencia-Cruz-CV-{ES,EN}.pdf
 * Navegador: variable CHROME_PATH o rutas habituales de Edge/Chrome en Windows, macOS y Linux.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = await import(pathToFileURL(join(ROOT, 'src/data/portfolioData.js')).href);
const { pick, profile, channels, experience, projects, skillAreas, education, cvFiles } = data;

const CV_PROJECT_IDS = ['rpa-ocr-uf', 'ai-quoter', 'sre-observability', 'krondata-platform', 'cnc', 'defensoria'];

const LABELS = {
  es: {
    summary: 'Perfil profesional',
    experience: 'Experiencia profesional',
    projects: 'Proyectos destacados',
    skills: 'Competencias técnicas',
    education: 'Educación y certificaciones',
    verify: 'Verificar',
    portfolio: 'Portafolio',
  },
  en: {
    summary: 'Professional summary',
    experience: 'Professional experience',
    projects: 'Selected projects',
    skills: 'Technical skills',
    education: 'Education & certifications',
    verify: 'Verify',
    portfolio: 'Portfolio',
  },
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const buildHtml = (lang) => {
  const L = LABELS[lang];
  const p = (v) => esc(pick(v, lang));
  const cvProjects = CV_PROJECT_IDS.map((id) => projects.find((x) => x.id === id)).filter(Boolean);
  const contactItems = [
    ...channels.filter((c) => c.key !== 'calendar').map((c) => ({ label: pick(c.label, lang), text: pick(c.detail, lang), href: c.href })),
    { label: L.portfolio, text: 'fcruz.vercel.app', href: data.contact.portfolio },
  ];

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>${esc(profile.name)} — CV (${lang.toUpperCase()})</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
<style>
  @page { size: A4; margin: 13mm 14mm 13mm 14mm; }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: Inter, 'Segoe UI', Arial, sans-serif; font-size: 9.1pt; line-height: 1.42; color: #1e293b; }
  a { color: inherit; text-decoration: none; }
  header { border-bottom: 2.2pt solid #0891b2; padding-bottom: 9pt; margin-bottom: 10pt; }
  h1 { font-family: 'Space Grotesk', Inter, sans-serif; font-size: 23pt; line-height: 1.05; margin: 0; color: #0f172a; letter-spacing: -0.02em; }
  .degree { margin: 3pt 0 0; font-weight: 600; color: #0e7490; font-size: 10pt; }
  .headline { margin: 2pt 0 0; color: #475569; font-size: 9pt; }
  .contact { display: flex; flex-wrap: wrap; gap: 2pt 12pt; margin-top: 6pt; font-size: 8.2pt; color: #475569; }
  .contact b { color: #0f172a; font-weight: 600; }
  h2 { font-family: 'Space Grotesk', Inter, sans-serif; font-size: 9.2pt; text-transform: uppercase; letter-spacing: 0.03em; color: #0e7490;
       margin: 12pt 0 6pt; padding-bottom: 3pt; border-bottom: 0.6pt solid #cbd5e1; break-after: avoid; }
  p { margin: 0; }
  .job { margin-bottom: 7.5pt; break-inside: avoid; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 10pt; }
  .role { font-weight: 700; color: #0f172a; font-size: 9.6pt; }
  .date { font-size: 8pt; font-weight: 600; color: #64748b; white-space: nowrap; }
  .org { color: #0e7490; font-weight: 500; font-size: 8.6pt; }
  .org span { color: #64748b; font-weight: 400; }
  ul { margin: 2.5pt 0 0; padding-left: 12pt; }
  li { margin: 1.2pt 0; }
  li::marker { color: #0891b2; }
  .projects { display: grid; grid-template-columns: 1fr 1fr; gap: 5pt 10pt; }
  .proj { border: 0.6pt solid #e2e8f0; border-radius: 4pt; padding: 5pt 7pt; break-inside: avoid; }
  .proj b { color: #0f172a; font-size: 8.8pt; }
  .proj p { font-size: 8pt; color: #475569; margin-top: 1.5pt; }
  .proj .stack { font-size: 7.4pt; color: #64748b; margin-top: 2pt; }
  .metric { color: #15803d; font-weight: 600; }
  .skills { display: grid; grid-template-columns: 34% 1fr; gap: 3pt 10pt; }
  .skills dt { font-weight: 700; color: #0f172a; }
  .skills dd { margin: 0; color: #334155; }
  .edu { display: flex; justify-content: space-between; gap: 10pt; margin-bottom: 3pt; break-inside: avoid; }
  .edu b { color: #0f172a; }
  .edu .inst { color: #475569; }
  .edu a { color: #0e7490; font-size: 7.6pt; font-weight: 600; margin-left: 4pt; }
</style>
</head>
<body>
<header>
  <h1>${esc(profile.name)}</h1>
  <p class="degree">${p(profile.degree)}</p>
  <p class="headline">${p(profile.headline)} · ${p(profile.location)}</p>
  <div class="contact">
    ${contactItems.map((c) => `<a href="${esc(c.href)}"><b>${esc(c.label)}:</b> ${esc(c.text)}</a>`).join('\n    ')}
  </div>
</header>

<h2>${L.summary}</h2>
<p>${p(profile.valueProp)} ${p(profile.pitch)} ${p(profile.about[2])}</p>

<h2>${L.experience}</h2>
${experience
  .map(
    (job) => `<div class="job">
  <div class="row"><span class="role">${p(job.role)}</span><span class="date">${p(job.period)}</span></div>
  <div class="org">${p(job.company)} · ${p(job.org)} <span>· ${p(job.mode)}</span></div>
  <ul>${job.achievements.map((a) => `<li>${p(a)}</li>`).join('')}</ul>
</div>`
  )
  .join('\n')}

<h2>${L.projects}</h2>
<div class="projects">
${cvProjects
  .map(
    (pr) => `<div class="proj">
  <b>${p(pr.title)}</b>
  <p>${p(pr.summary)}${pr.metrics ? ` <span class="metric">${esc(pr.metrics[0].value)} ${p(pr.metrics[0].label)}.</span>` : ''}</p>
  <div class="stack">${pr.stack.slice(0, 7).map((s) => esc(pick(s, lang))).join(' · ')}</div>
</div>`
  )
  .join('\n')}
</div>

<h2>${L.skills}</h2>
<dl class="skills">
${skillAreas.map((a) => `<dt>${p(a.title)}</dt><dd>${a.items.map((i) => esc(pick(i, lang))).join(' · ')}</dd>`).join('\n')}
</dl>

<h2>${L.education}</h2>
${education
  .map(
    (ed) => `<div class="edu"><span><b>${p(ed.title)}</b> <span class="inst">— ${p(ed.institution)}</span>${
      ed.verify ? `<a href="${esc(ed.verify)}">${L.verify} ↗</a>` : ''
    }</span><span class="date">${p(ed.date)}</span></div>`
  )
  .join('\n')}
</body>
</html>`;
};

const findBrowser = () => {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((c) => existsSync(c));
  if (!found) throw new Error('No se encontró Chrome/Edge. Define CHROME_PATH con la ruta del navegador.');
  return found;
};

const browser = findBrowser();
const tmp = mkdtempSync(join(tmpdir(), 'cv-'));
mkdirSync(join(ROOT, 'public/cv'), { recursive: true });

try {
  for (const lang of ['es', 'en']) {
    const htmlPath = join(tmp, `cv-${lang}.html`);
    const outPath = join(ROOT, 'public', cvFiles[lang]);
    writeFileSync(htmlPath, buildHtml(lang), 'utf8');
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-pdf-header-footer',
        `--user-data-dir=${join(tmp, 'profile')}`,
        '--virtual-time-budget=10000',
        `--print-to-pdf=${outPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { stdio: 'ignore', timeout: 90000 }
    );
    if (!existsSync(outPath)) throw new Error(`No se generó ${outPath}`);
    console.log(`✓ ${cvFiles[lang]}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
