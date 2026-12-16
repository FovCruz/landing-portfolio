/**
 * Definición de las entidades editables desde el modo administrador.
 * Cada tipo indica dónde vive en content.js, qué campos muestra el formulario y cómo se crea vacío.
 *
 * Tipos de campo:
 *   text | url | textarea      → texto plano
 *   i18n (multiline?)          → { es, en } (si ambos son iguales y `plainIfSame`, se guarda como string)
 *   i18nList                   → [{ es, en }] (una línea por ítem, ES y EN en paralelo)
 *   tags                       → ['A', 'B'] (separados por coma)
 *   metrics                    → [{ value, label: { es, en } }] (líneas "valor | etiqueta ES | etiqueta EN")
 *   bool | select | multi | icon | logo | image
 */
import { ICON_NAMES } from '../components/ui/Icon';

export const TECH_LOGOS = [
  'amazonwebservices', 'apache', 'bookstack', 'bootstrap', 'claude', 'cloudflare', 'css', 'django', 'docker', 'fastapi',
  'figma', 'git', 'githubactions', 'googlegemini', 'hetzner', 'html5', 'javascript', 'jira', 'jsonwebtokens', 'laravel',
  'letsencrypt', 'linode', 'linux', 'mariadb', 'microsoftsqlserver', 'mysql', 'n8n', 'nextdotjs', 'nginx', 'odoo', 'oracle',
  'php', 'postgresql', 'postman', 'powerautomate', 'powerbi', 'python', 'react', 'resend', 'tailwindcss', 'typescript',
  'uipath', 'vercel', 'vuedotjs', 'wordpress',
];

const categoriesOf = (content) =>
  content.projectCategories.filter((c) => c.key !== 'all').map((c) => ({ value: c.key, label: c.label.es }));

const iconOptions = ICON_NAMES.map((n) => ({ value: n, label: n }));

export const KINDS = {
  project: {
    title: 'Proyecto',
    list: () => ['projects'],
    insert: 'start',
    blank: (content) => ({
      id: '',
      categories: [categoriesOf(content)[0]?.value || 'web'],
      icon: 'layers',
      client: '',
      title: { es: '', en: '' },
      industry: { es: '', en: '' },
      summary: { es: '', en: '' },
      challenge: { es: '', en: '' },
      solution: { es: '', en: '' },
      highlights: [],
      stack: [],
      metrics: [],
      duration: { es: '', en: '' },
      delivered: { es: '', en: '' },
      links: {},
      private: false,
      image: '',
    }),
    idFrom: (v) => v.title?.es || v.title?.en,
    required: ['title'],
    fields: (content) => [
      { key: 'title', type: 'i18n', label: 'Título' },
      { key: 'categories', type: 'multi', label: 'Categorías (la primera es la principal)', options: categoriesOf(content) },
      { key: 'image', type: 'image', label: 'Imagen del proyecto', dir: 'projects', maxSize: 1600 },
      { key: 'icon', type: 'icon', label: 'Icono (se usa si no hay imagen)', options: iconOptions },
      { key: 'client', type: 'i18n', label: 'Cliente', plainIfSame: true },
      { key: 'industry', type: 'i18n', label: 'Industria / tipo' },
      { key: 'summary', type: 'i18n', label: 'Descripción breve', multiline: true },
      { key: 'challenge', type: 'i18n', label: 'Desafío', multiline: true },
      { key: 'solution', type: 'i18n', label: 'Solución', multiline: true },
      { key: 'highlights', type: 'i18nList', label: 'Puntos destacados (uno por línea)' },
      { key: 'stack', type: 'tags', label: 'Stack tecnológico (separado por comas)' },
      { key: 'metrics', type: 'metrics', label: 'Métricas de impacto (valor | etiqueta ES | etiqueta EN)' },
      { key: 'duration', type: 'i18n', label: 'Duración', half: true },
      { key: 'delivered', type: 'i18n', label: 'Fecha / entrega', half: true },
      { key: 'links.live', type: 'url', label: 'URL en vivo' },
      { key: 'links.repo', type: 'url', label: 'Repositorio' },
      { key: 'links.case', type: 'url', label: 'Caso de estudio' },
      { key: 'private', type: 'bool', label: 'Caso privado — mostrar badge "Arquitectura Privada / Caso Técnico" (sin enlaces públicos)' },
    ],
  },

  experience: {
    title: 'Experiencia',
    list: () => ['experience'],
    insert: 'start',
    blank: () => ({
      id: '',
      current: false,
      role: { es: '', en: '' },
      company: '',
      org: { es: '', en: '' },
      period: { es: '', en: '' },
      mode: { es: '', en: '' },
      summary: { es: '', en: '' },
      achievements: [],
      metrics: [],
      stack: [],
      link: '',
    }),
    idFrom: (v) => `${typeof v.company === 'string' ? v.company : v.company?.es || ''}-${v.role?.es || ''}`,
    required: ['role'],
    fields: () => [
      { key: 'role', type: 'i18n', label: 'Cargo' },
      { key: 'company', type: 'i18n', label: 'Empresa', plainIfSame: true, half: true },
      { key: 'org', type: 'i18n', label: 'Institución / organización', half: true },
      { key: 'period', type: 'i18n', label: 'Fechas (p. ej. Oct. 2024 – Dic. 2025)', half: true },
      { key: 'mode', type: 'i18n', label: 'Modalidad', half: true },
      { key: 'current', type: 'bool', label: 'Cargo actual (muestra el indicador "Actual")' },
      { key: 'summary', type: 'i18n', label: 'Resumen', multiline: true },
      { key: 'achievements', type: 'i18nList', label: 'Logros (uno por línea)' },
      { key: 'metrics', type: 'metrics', label: 'Métricas (valor | etiqueta ES | etiqueta EN) — se muestran 3' },
      { key: 'stack', type: 'tags', label: 'Stack (separado por comas)' },
      { key: 'link', type: 'url', label: 'Enlace (opcional)' },
    ],
  },

  education: {
    title: 'Certificación / formación',
    list: () => ['education'],
    insert: 'end',
    blank: () => ({
      id: '',
      type: 'cert',
      logo: '',
      issuer: '',
      hours: '',
      description: { es: '', en: '' },
      title: { es: '', en: '' },
      institution: { es: '', en: '' },
      date: { es: '', en: '' },
      verify: '',
      imageScale: 1,
      imageOffsetX: 0,
      imageOffsetY: 0,
    }),
    idFrom: (v) => v.title?.es,
    required: ['title'],
    fields: () => [
      {
        key: 'type',
        type: 'select',
        label: 'Tipo',
        options: [
          { value: 'cert', label: 'Certificación' },
          { value: 'degree', label: 'Título profesional' },
        ],
      },
      { key: 'title', type: 'i18n', label: 'Título' },
      { key: 'institution', type: 'i18n', label: 'Institución' },
      { key: 'issuer', type: 'i18n', label: 'Entidad emisora (texto alternativo del logo)', plainIfSame: true },
      { key: 'hours', type: 'i18n', label: 'Horas / duración', plainIfSame: true, half: true },
      { key: 'date', type: 'i18n', label: 'Fecha de emisión', half: true },
      { key: 'description', type: 'i18n', label: 'Descripción', multiline: true },
      { key: 'verify', type: 'url', label: 'Enlace de verificación (vacío = "Verificación a solicitud")' },
      { key: 'logo', type: 'image', label: 'Logo de la institución', dir: 'logos/inst', maxSize: 600 },
      { key: 'imageFraming', type: 'framing', imageKey: 'logo', label: 'Encuadre de la insignia en el círculo' },
    ],
  },

  channel: {
    title: 'Canal / red social',
    list: () => ['channels'],
    insert: 'end',
    keyField: 'key',
    blank: () => ({
      key: '',
      icon: 'link',
      href: 'https://',
      label: { es: '', en: '' },
      description: { es: '', en: '' },
      linkText: '',
      detail: '',
      sidebar: true,
    }),
    idFrom: (v) => v.label?.es,
    required: ['label', 'href'],
    fields: () => [
      { key: 'label', type: 'i18n', label: 'Nombre' },
      { key: 'description', type: 'i18n', label: 'Descripción breve' },
      { key: 'href', type: 'url', label: 'URL o enlace (https://…, mailto:…, tel:…)' },
      { key: 'linkText', type: 'text', label: 'Texto visible del enlace (p. ej. github.com/FovCruz)' },
      { key: 'detail', type: 'text', label: 'Dato para el CV (p. ej. usuario o número)' },
      { key: 'icon', type: 'icon', label: 'Icono', options: iconOptions },
      { key: 'sidebar', type: 'bool', label: 'Mostrar en la barra lateral flotante' },
    ],
  },

  skill: {
    title: 'Tecnología / herramienta',
    list: (ctx) => ['skillAreas', ctx, 'items'],
    insert: 'end',
    // Los ítems pueden ser string, { es, en } o { es, en, logo }; el formulario los normaliza.
    toForm: (item) =>
      typeof item === 'string' ? { es: item, en: item, logo: 'auto' } : { es: item.es || '', en: item.en || item.es || '', logo: 'logo' in item ? item.logo || 'none' : 'auto' },
    fromForm: (v) => {
      const es = v.es.trim();
      const en = (v.en || '').trim() || es;
      if (v.logo === 'auto') return es === en ? es : { es, en };
      return { es, en, logo: v.logo === 'none' ? null : v.logo };
    },
    blank: () => ({ es: '', en: '', logo: 'auto' }),
    required: ['es'],
    fields: () => [
      { key: 'es', type: 'text', label: 'Nombre (ES)', half: true },
      { key: 'en', type: 'text', label: 'Nombre (EN) — vacío = igual al ES', half: true },
      {
        key: 'logo',
        type: 'logo',
        label: 'Icono',
        options: [{ value: 'auto', label: 'Automático (según el nombre)' }, { value: 'none', label: 'Icono del área' }, ...TECH_LOGOS.map((s) => ({ value: s, label: s }))],
      },
    ],
  },

  profile: {
    title: 'Perfil e identidad',
    single: ['profile'],
    fields: () => [
      { key: 'name', type: 'text', label: 'Nombre completo', half: true },
      { key: 'shortName', type: 'text', label: 'Nombre corto', half: true },
      { key: 'greeting', type: 'i18n', label: 'Saludo (Hola, soy)' },
      { key: 'title', type: 'i18n', label: 'Subtítulo profesional' },
      { key: 'intro', type: 'i18nList', label: 'Párrafos del hero (uno por línea)' },
      { key: 'degree', type: 'i18n', label: 'Título profesional (CV)' },
      { key: 'headline', type: 'i18n', label: 'Titular (CV)' },
      { key: 'location', type: 'i18n', label: 'Ubicación', half: true },
      { key: 'availability', type: 'i18n', label: 'Disponibilidad', half: true },
      { key: 'pitch', type: 'i18n', label: 'Resumen profesional (CV)', multiline: true },
      { key: 'about', type: 'i18nList', label: 'Párrafos de "Sobre mí" (uno por línea)' },
      { key: 'stats', type: 'metrics', label: 'Cifras de "Sobre mí" (valor | etiqueta ES | etiqueta EN)' },
      { key: 'photo', type: 'image', label: 'Foto de perfil', dir: 'brand', maxSize: 1000 },
    ],
  },

  contact: {
    title: 'Datos de contacto',
    single: ['contact'],
    fields: () => [
      { key: 'email', type: 'text', label: 'Correo', half: true },
      { key: 'phoneDisplay', type: 'text', label: 'Teléfono visible', half: true },
      { key: 'whatsapp', type: 'url', label: 'WhatsApp (https://wa.me/…)' },
      { key: 'calendar', type: 'url', label: 'Agendar reunión (Google Calendar)' },
      { key: 'linkedin', type: 'url', label: 'LinkedIn' },
      { key: 'github', type: 'url', label: 'GitHub' },
      { key: 'company', type: 'url', label: 'Sitio empresa' },
      { key: 'portfolio', type: 'url', label: 'Portafolio' },
    ],
    note: 'Estos datos alimentan el botón "Agendar Reunión", el correo vertical y el WhatsApp flotante. Los canales de la sección Contacto se editan uno a uno.',
  },
};
