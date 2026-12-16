/**
 * Contenido editable del portafolio (bilingüe es/en).
 * Lo edita el modo administrador (/login_admin), que publica este archivo vía GitHub API,
 * o se puede editar a mano. Debe seguir siendo un objeto literal serializable (sin funciones).
 */
const content = {
  "profile": {
    "name": "Fabián Valencia Cruz",
    "shortName": "Fabián V. Cruz",
    "initials": "FVC",
    "degree": {
      "es": "Ingeniero en Computación e Informática · Duoc UC",
      "en": "Computer & Information Systems Engineer · Duoc UC"
    },
    "headline": {
      "es": "Arquitectura Cloud · Desarrollo Full-Stack · Automatización RPA & IA · Continuidad Operacional",
      "en": "Cloud Architecture · Full-Stack Development · RPA & AI Automation · Operational Continuity"
    },
    "location": {
      "es": "Región de Valparaíso, Chile",
      "en": "Valparaíso Region, Chile"
    },
    "availability": {
      "es": "Disponible para proyectos y nuevos desafíos",
      "en": "Open to projects and new challenges"
    },
    "greeting": {
      "es": "Hola, soy",
      "en": "Hi, I'm"
    },
    "title": {
      "es": "Ingeniero Informático · Arquitectura Cloud, Full-Stack & Automatización IA",
      "en": "Computer Engineer · Cloud Architecture, Full-Stack & AI Automation"
    },
    "intro": [
      {
        "es": "Más de 5 años combinando desarrollo Full-Stack con la administración de infraestructura cloud en AWS, Linode y Hetzner, y la continuidad operacional de sistemas críticos y ERP del sector público.",
        "en": "Over 5 years combining full-stack development with cloud infrastructure administration on AWS, Linode and Hetzner, and the operational continuity of critical public-sector systems and ERPs."
      },
      {
        "es": "Automatizo procesos de punta a punta con Python, n8n, RPA y agentes de IA, para que la operación sea medible, segura y continua.",
        "en": "I automate processes end to end with Python, n8n, RPA and AI agents, so operations stay measurable, secure and continuous."
      }
    ],
    "valueProp": {
      "es": "Diseño, despliego y mantengo operando la tecnología que sostiene servicios críticos.",
      "en": "I design, deploy and keep running the technology behind mission-critical services."
    },
    "pitch": {
      "es": "Desde un ERP municipal bajo SLA e ITIL v4 hasta arquitecturas multi-VPS con Docker, agentes de IA y robots RPA: conecto infraestructura, software y equipos para que la operación sea medible, segura y continua.",
      "en": "From a municipal ERP run under SLAs and ITIL v4 to multi-VPS Docker architectures, AI agents and RPA robots: I connect infrastructure, software and teams so operations stay measurable, secure and continuous."
    },
    "about": [
      {
        "es": "Soy Ingeniero en Computación e Informática (Duoc UC) con trayectoria basada en la operación de servicios críticos —con SLAs, mesas de ayuda, monitoreo 24/7 y equipos en terreno— y la construcción de software y arquitectura cloud de punta a punta.",
        "en": "I am a Computer & Information Systems Engineer (Duoc UC) whose path joins two worlds that rarely meet: running critical services —SLAs, service desks, 24/7 monitoring and field teams— and building software and cloud architecture end to end."
      },
      {
        "es": "Administré el ERP Municipal Proexsi de la Municipalidad de Quillota en sus módulos más sensibles y, en paralelo, desarrollo proyectos de consultoría tecnológica bajo Krondata: plataformas, infraestructura cloud y automatización para instituciones públicas, gremios y empresas.",
        "en": "I administered the Proexsi Municipal ERP for the Municipality of Quillota across its most sensitive modules and, in parallel, deliver technology consulting projects under Krondata: platforms, cloud infrastructure and automation for public institutions, trade associations and companies."
      },
      {
        "es": "Mi enfoque: documentar, medir y automatizar. Reduje un proceso mensual de 2 horas a 8 minutos con RPA + OCR, coordiné la operación técnica regional del Censo y opero infraestructura propia con observabilidad y alertas en tiempo real.",
        "en": "My approach: document, measure and automate. I cut a 2-hour monthly process down to 8 minutes with RPA + OCR, coordinated the regional technical operation of the national Census and run my own infrastructure with real-time observability and alerting."
      }
    ],
    "pillars": [
      {
        "key": "cloud",
        "icon": "cloud",
        "title": {
          "es": "Cloud & Infraestructura",
          "en": "Cloud & Infrastructure"
        },
        "text": {
          "es": "Arquitecturas multi-VPS (AWS, Hetzner, Linode), Docker, Nginx, Cloudflare y hardening de servidores Linux.",
          "en": "Multi-VPS architectures (AWS, Hetzner, Linode), Docker, Nginx, Cloudflare and Linux server hardening."
        }
      },
      {
        "key": "fullstack",
        "icon": "code",
        "title": {
          "es": "Desarrollo Full-Stack",
          "en": "Full-Stack Development"
        },
        "text": {
          "es": "APIs REST con JWT, Python (Django/FastAPI), PHP y React para plataformas institucionales y transaccionales.",
          "en": "REST APIs with JWT, Python (Django/FastAPI), PHP and React for institutional and transactional platforms."
        }
      },
      {
        "key": "ai",
        "icon": "bot",
        "title": {
          "es": "Automatización RPA & IA",
          "en": "RPA & AI Automation"
        },
        "text": {
          "es": "Robots UiPath, pipelines OCR en Python, orquestación n8n y agentes con Gemini, Claude y RAG.",
          "en": "UiPath robots, Python OCR pipelines, n8n orchestration and agents built on Gemini, Claude and RAG."
        }
      },
      {
        "key": "ops",
        "icon": "shield",
        "title": {
          "es": "Continuidad Operacional",
          "en": "Operational Continuity"
        },
        "text": {
          "es": "Gestión de SLAs bajo ITIL v4, soporte N2/N3, monitoreo 24/7 y documentación técnica de runbooks.",
          "en": "SLA management under ITIL v4, L2/L3 support, 24/7 monitoring and technical runbook documentation."
        }
      }
    ],
    "stats": [
      {
        "value": "+9",
        "label": {
          "es": "AÑOS OPERANDO SERVICIOS Y TI",
          "en": "years running services & IT"
        }
      },
      {
        "value": "+30",
        "label": {
          "es": "PROYECTOS IMPLICADO",
          "en": "projects delivered"
        }
      },
      {
        "value": "93%",
        "label": {
          "es": "menos tiempo operativo con RPA",
          "en": "less operating time with RPA"
        }
      },
      {
        "value": "8",
        "label": {
          "es": "módulos ERP críticos bajo SLA",
          "en": "critical ERP modules under SLA"
        }
      }
    ],
    "photo": "brand/profile.jpg"
  },
  "contact": {
    "email": "fov.cruz@gmail.com",
    "phoneDisplay": "+56 9 6422 9717",
    "whatsapp": "https://wa.me/56964229717",
    "calendar": "https://calendar.google.com/calendar/appointments/schedules/AcZssZ3N75deN_5Cye0XC9Fg6lGQwamIpoR4hZGA2mQqGdOinclKUGXmzYYumI-gr8UEdk_5bPEKxX-V",
    "linkedin": "https://www.linkedin.com/in/fabian-osvaldo-cruz/",
    "github": "https://github.com/FovCruz",
    "company": "https://krondata.cl",
    "portfolio": "https://fcruz.vercel.app"
  },
  "channels": [
    {
      "key": "whatsapp",
      "icon": "whatsapp",
      "href": "https://wa.me/56964229717",
      "label": {
        "es": "WhatsApp",
        "en": "WhatsApp"
      },
      "description": {
        "es": "Contacto directo",
        "en": "Direct contact"
      },
      "linkText": "wa.me/56964229717",
      "detail": "+56 9 6422 9717",
      "sidebar": true
    },
    {
      "key": "calendar",
      "icon": "calendar",
      "href": "https://calendar.google.com/calendar/appointments/schedules/AcZssZ3N75deN_5Cye0XC9Fg6lGQwamIpoR4hZGA2mQqGdOinclKUGXmzYYumI-gr8UEdk_5bPEKxX-V",
      "label": {
        "es": "Agendar reunión",
        "en": "Book a meeting"
      },
      "description": {
        "es": "Agenda una videollamada",
        "en": "Book a video call"
      },
      "linkText": "calendar.google.com",
      "detail": {
        "es": "Google Calendar",
        "en": "Google Calendar"
      },
      "sidebar": false
    },
    {
      "key": "linkedin",
      "icon": "linkedin",
      "href": "https://www.linkedin.com/in/fabian-osvaldo-cruz/",
      "label": {
        "es": "LinkedIn",
        "en": "LinkedIn"
      },
      "description": {
        "es": "Red profesional y trayectoria",
        "en": "Professional network & career"
      },
      "linkText": "linkedin.com/in/fabian-osvaldo-cruz",
      "detail": "in/fabian-osvaldo-cruz",
      "sidebar": true
    },
    {
      "key": "github",
      "icon": "github",
      "href": "https://github.com/FovCruz",
      "label": {
        "es": "GitHub",
        "en": "GitHub"
      },
      "description": {
        "es": "Repositorios y código",
        "en": "Repositories & code"
      },
      "linkText": "github.com/FovCruz",
      "detail": "github.com/FovCruz",
      "sidebar": true
    },
    {
      "key": "email",
      "icon": "mail",
      "href": "mailto:fov.cruz@gmail.com",
      "label": {
        "es": "Correo",
        "en": "Email"
      },
      "description": {
        "es": "Correo directo",
        "en": "Direct email"
      },
      "linkText": "fov.cruz@gmail.com",
      "detail": "fov.cruz@gmail.com",
      "sidebar": true
    },
    {
      "key": "company",
      "icon": "globe",
      "href": "https://krondata.cl",
      "label": {
        "es": "Krondata",
        "en": "Krondata"
      },
      "description": {
        "es": "Consultoría tecnológica",
        "en": "Technology consulting"
      },
      "linkText": "krondata.cl",
      "detail": "krondata.cl",
      "sidebar": false
    }
  ],
  "cvFiles": {
    "es": "cv/Fabian-Valencia-Cruz-CV-ES.pdf",
    "en": "cv/Fabian-Valencia-Cruz-CV-EN.pdf"
  },
  "projectCategories": [
    {
      "key": "all",
      "label": {
        "es": "Todos",
        "en": "All"
      }
    },
    {
      "key": "ai",
      "label": {
        "es": "Automatización & IA",
        "en": "Automation & AI"
      }
    },
    {
      "key": "cloud",
      "label": {
        "es": "Cloud & Infraestructura",
        "en": "Cloud & Infrastructure"
      }
    },
    {
      "key": "web",
      "label": {
        "es": "Plataformas Web",
        "en": "Web Platforms"
      }
    },
    {
      "key": "erp",
      "label": {
        "es": "Sistemas & ERP",
        "en": "Systems & ERP"
      }
    }
  ],
  "projects": [
    {
      "id": "krondata-platform",
      "categories": [
        "web",
        "cloud"
      ],
      "icon": "layers",
      "client": "Krondata",
      "title": {
        "es": "Krondata — Plataforma Full-Stack y Arquitectura Cloud",
        "en": "Krondata — Full-Stack Platform & Cloud Architecture"
      },
      "industry": {
        "es": "Ecosistema propio · Firma tecnológica",
        "en": "In-house ecosystem · Technology firm"
      },
      "summary": {
        "es": "Sitio corporativo y plataforma comercial de Krondata: WordPress 100% a medida sin page builders, sobre doble VPS Linux con Docker, Cloudflare y CI/CD.",
        "en": "Krondata's corporate site and sales platform: 100% custom WordPress with no page builders, running on dual Linux VPS with Docker, Cloudflare and CI/CD."
      },
      "challenge": {
        "es": "Construir la vitrina comercial de la firma con el mismo estándar que se ofrece a los clientes: rápida, segura, administrable y con catálogos dinámicos de servicios, proyectos y etapas, sin depender de constructores visuales pesados.",
        "en": "Build the firm's commercial showcase to the same standard offered to clients: fast, secure, manageable, with dynamic catalogs of services, projects and stages, without relying on heavy visual builders."
      },
      "solution": {
        "es": "Tema propio basado en _s (Underscores) con Custom Post Types (servicios, proyectos, etapas) y taxonomías por industria y tecnología gestionadas con ACF. Despliegue en doble VPS Linux (Linode) con Docker y Nginx/Apache, Cloudflare como Proxy + WAF, SSL/TLS con Origin CA y Email Routing, y pipeline CI/CD con GitHub Actions.",
        "en": "Custom theme built on _s (Underscores) with Custom Post Types (services, projects, stages) and industry/technology taxonomies managed with ACF. Deployed on dual Linux VPS (Linode) with Docker and Nginx/Apache, Cloudflare as Proxy + WAF, SSL/TLS with Origin CA and Email Routing, plus a GitHub Actions CI/CD pipeline."
      },
      "highlights": [
        {
          "es": "Tema _s + CPT + ACF, sin page builders",
          "en": "_s theme + CPT + ACF, no page builders"
        },
        {
          "es": "Doble VPS Linux con Docker y Nginx/Apache",
          "en": "Dual Linux VPS with Docker and Nginx/Apache"
        },
        {
          "es": "Cloudflare: Proxy, WAF, Origin CA y Email Routing",
          "en": "Cloudflare: Proxy, WAF, Origin CA and Email Routing"
        },
        {
          "es": "CI/CD automatizado con GitHub Actions",
          "en": "Automated CI/CD with GitHub Actions"
        }
      ],
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "Linode",
        "Docker",
        "Nginx",
        "Apache",
        "Cloudflare",
        "GitHub Actions"
      ],
      "links": {
        "live": "https://krondata.cl",
        "repo": "",
        "case": ""
      },
      "image": "projects/krondata-platform-20261215010400.webp",
      "metrics": [],
      "duration": {
        "es": "",
        "en": ""
      },
      "delivered": {
        "es": "",
        "en": ""
      }
    },
    {
      "id": "ai-quoter",
      "categories": [
        "ai",
        "cloud"
      ],
      "icon": "sparkles",
      "client": "Krondata",
      "title": {
        "es": "Cotizador Inteligente con IA y RAG",
        "en": "AI-Powered Smart Quoting Engine with RAG"
      },
      "industry": {
        "es": "Automatización comercial",
        "en": "Sales automation"
      },
      "summary": {
        "es": "Precotizaciones en minutos: cálculo en UF en backend, redacción comercial con Google Gemini, PDF de alta fidelidad con Gotenberg y envío transaccional orquestado por n8n.",
        "en": "Pre-quotes in minutes: UF-based pricing in the backend, sales copy written by Google Gemini, high-fidelity PDFs with Gotenberg and transactional delivery orchestrated by n8n."
      },
      "challenge": {
        "es": "Responder solicitudes de cotización con rapidez y consistencia comercial sin redactar cada propuesta a mano, manteniendo precios correctos (indexados a UF) y seguridad en un formulario público.",
        "en": "Answer quote requests quickly and with consistent sales messaging without hand-writing each proposal, while keeping prices correct (UF-indexed) and a public form secure."
      },
      "solution": {
        "es": "Motor de cálculo en backend con valor UF actualizado por cron jobs; redacción estructurada vía Google Gemini API; renderizado PDF con Gotenberg en red interna Docker; orquestación en n8n y envío por API Resend. Seguridad con nonces y firma criptográfica HMAC-SHA256 entre servicios, y base documental preparada para RAG con pgvector.",
        "en": "Backend pricing engine with UF values refreshed by cron jobs; structured copywriting via the Google Gemini API; PDF rendering with Gotenberg on an internal Docker network; n8n orchestration and delivery through the Resend API. Secured with nonces and HMAC-SHA256 signatures between services, with a document base ready for RAG on pgvector."
      },
      "highlights": [
        {
          "es": "Google Gemini API para redacción comercial",
          "en": "Google Gemini API for sales copywriting"
        },
        {
          "es": "Gotenberg aislado en red interna Docker",
          "en": "Gotenberg isolated on an internal Docker network"
        },
        {
          "es": "Firma HMAC-SHA256 + nonces entre servicios",
          "en": "HMAC-SHA256 signatures + nonces between services"
        },
        {
          "es": "Base documental lista para RAG (pgvector)",
          "en": "Document base ready for RAG (pgvector)"
        }
      ],
      "stack": [
        "n8n",
        "Google Gemini API",
        "Gotenberg",
        "Resend API",
        "Docker",
        "PostgreSQL",
        "pgvector",
        "PHP",
        "Cron"
      ],
      "links": {
        "live": "https://krondata.cl/cotizador/",
        "repo": "",
        "case": ""
      },
      "image": "projects/ai-quoter-20261215010844.webp",
      "metrics": [],
      "duration": {
        "es": "",
        "en": ""
      },
      "delivered": {
        "es": "",
        "en": ""
      }
    },
    {
      "id": "rpa-ocr-uf",
      "categories": [
        "ai",
        "erp"
      ],
      "icon": "bot",
      "client": {
        "es": "Municipalidad de Quillota",
        "en": "Municipality of Quillota"
      },
      "title": {
        "es": "RPA + OCR de Indicadores Económicos (UF) en Sistema Legacy COBOL",
        "en": "RPA + OCR for Economic Indicators (UF) in a Legacy COBOL System"
      },
      "industry": {
        "es": "Sector público · Gobierno local",
        "en": "Public sector · Local government"
      },
      "summary": {
        "es": "Pipeline OCR en Python + robot UiPath que extrae, inyecta y valida los valores mensuales de la UF en el sistema municipal legacy COBOL. De 2 horas a 8 minutos.",
        "en": "Python OCR pipeline + UiPath robot that extracts, injects and validates monthly UF values in the municipal legacy COBOL system. From 2 hours down to 8 minutes."
      },
      "challenge": {
        "es": "Cada mes, los valores diarios de la UF debían digitarse manualmente en un sistema interno legacy (COBOL) sin APIs: un proceso lento, repetitivo y expuesto a errores de digitación con impacto financiero.",
        "en": "Every month, daily UF values had to be typed by hand into a legacy internal system (COBOL) with no APIs: a slow, repetitive process exposed to typing errors with financial impact."
      },
      "solution": {
        "es": "Pipeline de OCR y extracción en Python desde miindicador.cl y la guía previsional mensual, empaquetado como ejecutable .exe e integrado con un robot UiPath que inyecta los registros en el sistema COBOL y valida cada valor contra la fuente.",
        "en": "OCR and data-extraction pipeline in Python from miindicador.cl and the monthly social-security guide, packaged as a standalone .exe and integrated with a UiPath robot that injects records into the COBOL system and validates every value against the source."
      },
      "highlights": [
        {
          "es": "OCR + extracción en Python empaquetado en .exe",
          "en": "Python OCR + extraction packaged as .exe"
        },
        {
          "es": "Robot UiPath sobre sistema legacy COBOL",
          "en": "UiPath robot on a legacy COBOL system"
        },
        {
          "es": "Validación automática registro a registro",
          "en": "Automatic record-by-record validation"
        },
        {
          "es": "Eliminación total de errores de digitación",
          "en": "Typing errors fully eliminated"
        }
      ],
      "metrics": [
        {
          "value": "93,33%",
          "label": {
            "es": "menos tiempo operativo",
            "en": "less operating time"
          }
        },
        {
          "value": "2 h → 8 min",
          "label": {
            "es": "por ciclo mensual",
            "en": "per monthly cycle"
          }
        },
        {
          "value": "15x",
          "label": {
            "es": "más rápido",
            "en": "faster"
          }
        },
        {
          "value": "0",
          "label": {
            "es": "errores de digitación",
            "en": "typing errors"
          }
        }
      ],
      "stack": [
        "Python",
        "OCR",
        "UiPath",
        "COBOL",
        "PyInstaller (.exe)"
      ],
      "links": {
        "live": "",
        "repo": "",
        "case": ""
      },
      "image": "projects/rpa-ocr-uf-20261215011440.webp",
      "duration": {
        "es": "",
        "en": ""
      },
      "delivered": {
        "es": "",
        "en": ""
      }
    },
    {
      "id": "sre-observability",
      "categories": [
        "cloud"
      ],
      "icon": "activity",
      "client": "Krondata",
      "title": {
        "es": "Sistema SRE de Observabilidad y Monitoreo Cloud-Native",
        "en": "Cloud-Native SRE Observability & Monitoring System"
      },
      "industry": {
        "es": "Infraestructura propia · SRE",
        "en": "In-house infrastructure · SRE"
      },
      "summary": {
        "es": "Arquitectura modular MON-01 / MON-02 / ALERT-01 sobre Debian 12 y Docker: métricas push vía Bash/Cron, persistencia en PostgreSQL y alertas en tiempo real por Telegram.",
        "en": "Modular MON-01 / MON-02 / ALERT-01 architecture on Debian 12 and Docker: push metrics via Bash/Cron, PostgreSQL persistence and real-time Telegram alerts."
      },
      "challenge": {
        "es": "Detectar caídas y degradación de los servidores y sitios administrados antes que los clientes, sin pagar plataformas SaaS de monitoreo ni recibir avalanchas de alertas repetidas.",
        "en": "Detect outages and degradation of managed servers and sites before clients do, without paying for SaaS monitoring platforms or getting flooded by repeated alerts."
      },
      "solution": {
        "es": "Agentes de recolección Push en Bash/Cron sobre VPS Debian 12, persistencia transaccional con UPSERT en PostgreSQL, máquina de estados anti-spam que solo notifica cambios de estado (caída/recuperación) y alertas formateadas hacia Telegram Bot API.",
        "en": "Push collection agents in Bash/Cron on Debian 12 VPS, transactional persistence with UPSERT in PostgreSQL, an anti-spam state machine that only notifies state changes (down/recovered) and formatted alerts to the Telegram Bot API."
      },
      "highlights": [
        {
          "es": "Módulos MON-01, MON-02 y ALERT-01",
          "en": "MON-01, MON-02 and ALERT-01 modules"
        },
        {
          "es": "UPSERT transaccional en PostgreSQL",
          "en": "Transactional UPSERT in PostgreSQL"
        },
        {
          "es": "Máquina de estados anti-spam",
          "en": "Anti-spam state machine"
        },
        {
          "es": "Alertas en tiempo real vía Telegram Bot API",
          "en": "Real-time alerts via Telegram Bot API"
        }
      ],
      "stack": [
        "Debian 12",
        "Docker",
        "Bash",
        "Cron",
        "PostgreSQL",
        "Telegram Bot API"
      ],
      "links": {},
      "image": "projects/illustrations/sre-observability.svg"
    },
    {
      "id": "knowledge-base",
      "categories": [
        "erp",
        "cloud"
      ],
      "icon": "book",
      "client": "wiki.fcruz.dev",
      "title": {
        "es": "Base de Conocimientos Técnica Corporativa (BookStack)",
        "en": "Corporate Technical Knowledge Base (BookStack)"
      },
      "industry": {
        "es": "Gestión del conocimiento · ITSM",
        "en": "Knowledge management · ITSM"
      },
      "summary": {
        "es": "Plataforma documental autoalojada con runbooks, procedimientos estandarizados y guías operativas para soporte N2/N3 y continuidad operacional.",
        "en": "Self-hosted documentation platform with runbooks, standardized procedures and operating guides for L2/L3 support and operational continuity."
      },
      "challenge": {
        "es": "El conocimiento operativo crítico vivía en correos, chats y en la memoria de las personas, alargando la resolución de incidentes y la incorporación de nuevos integrantes.",
        "en": "Critical operational knowledge lived in emails, chats and people’s memory, lengthening incident resolution and onboarding of new team members."
      },
      "solution": {
        "es": "Implementación y administración de BookStack en servidor propio, con estructura por libros/capítulos para runbooks, procedimientos estandarizados de soporte N2/N3 y guías de continuidad operacional.",
        "en": "Deployment and administration of BookStack on a self-managed server, structured into books/chapters for runbooks, standardized L2/L3 support procedures and operational continuity guides."
      },
      "highlights": [
        {
          "es": "Runbooks y procedimientos N2/N3",
          "en": "L2/L3 runbooks and procedures"
        },
        {
          "es": "Estandarización alineada a ITIL v4",
          "en": "Standardization aligned with ITIL v4"
        },
        {
          "es": "Autoalojado y administrado end-to-end",
          "en": "Self-hosted and managed end to end"
        }
      ],
      "stack": [
        "BookStack",
        "Linux",
        "Nginx",
        "MySQL/MariaDB",
        "ITIL v4"
      ],
      "links": {},
      "image": "projects/illustrations/knowledge-base.svg"
    },
    {
      "id": "raffles-saas",
      "categories": [
        "web"
      ],
      "icon": "ticket",
      "client": {
        "es": "Proyecto SaaS",
        "en": "SaaS project"
      },
      "title": {
        "es": "Plataforma SaaS de Rifas y Sorteos Automatizados",
        "en": "Automated Raffle & Draw SaaS Platform"
      },
      "industry": {
        "es": "Transaccional · SaaS",
        "en": "Transactional · SaaS"
      },
      "summary": {
        "es": "Ticketera interactiva de hasta 600 números con control de concurrencia, buscador público por RUT y panel de administración multi-rol.",
        "en": "Interactive ticketing board of up to 600 numbers with concurrency control, public lookup by national ID (RUT) and a multi-role admin panel."
      },
      "challenge": {
        "es": "Evitar que dos compradores reserven el mismo número al mismo tiempo y dar transparencia pública a los participantes, en una aplicación preparada para escalar a pagos en línea.",
        "en": "Prevent two buyers from reserving the same number at the same time and give participants public transparency, in an app ready to scale into online payments."
      },
      "solution": {
        "es": "Aplicación web transaccional con bloqueo temporal de números durante la compra, buscador por RUT, panel multi-rol (administración, ventas) y arquitectura preparada para Webpay Plus, Supabase y despliegue en Docker.",
        "en": "Transactional web app with temporary number locking during checkout, RUT lookup, a multi-role panel (admin, sales) and an architecture ready for Webpay Plus, Supabase and Docker deployment."
      },
      "highlights": [
        {
          "es": "Hasta 600 números con bloqueo temporal",
          "en": "Up to 600 numbers with temporary locking"
        },
        {
          "es": "Control de concurrencia en reservas",
          "en": "Concurrency control on reservations"
        },
        {
          "es": "Preparada para Webpay Plus y Supabase",
          "en": "Ready for Webpay Plus and Supabase"
        }
      ],
      "stack": [
        "React",
        "Supabase",
        "PostgreSQL",
        "Webpay Plus",
        "Docker"
      ],
      "links": {},
      "image": "projects/illustrations/raffles-saas.svg"
    },
    {
      "id": "atomia",
      "categories": [
        "web"
      ],
      "icon": "cpu",
      "client": "AtomIA",
      "title": {
        "es": "Plataforma Digital & Configurador Interactivo AtomIA",
        "en": "AtomIA Digital Platform & Interactive Configurator"
      },
      "industry": {
        "es": "Tecnología · Servicios digitales",
        "en": "Technology · Digital services"
      },
      "summary": {
        "es": "Interfaz con estética Glassmorphism / Liquid Glass y configurador SPA en tiempo real para servicios de desarrollo, cloud y automatización.",
        "en": "Glassmorphism / Liquid Glass interface with a real-time SPA configurator for development, cloud and automation services."
      },
      "challenge": {
        "es": "Explicar una oferta técnica amplia de forma simple y permitir que el visitante arme su propia solución sin fricción.",
        "en": "Explain a broad technical offering simply and let visitors assemble their own solution without friction."
      },
      "solution": {
        "es": "SPA con configurador interactivo que recalcula la propuesta en tiempo real según los servicios elegidos, sobre un sistema visual Glassmorphism / Liquid Glass responsivo.",
        "en": "SPA with an interactive configurator that recalculates the proposal in real time based on the selected services, on a responsive Glassmorphism / Liquid Glass visual system."
      },
      "highlights": [
        {
          "es": "Configurador SPA en tiempo real",
          "en": "Real-time SPA configurator"
        },
        {
          "es": "Sistema visual Liquid Glass",
          "en": "Liquid Glass visual system"
        }
      ],
      "stack": [
        "React",
        "JavaScript",
        "Tailwind CSS",
        "UI/UX"
      ],
      "links": {},
      "image": "projects/illustrations/atomia.svg"
    },
    {
      "id": "legal-realestate",
      "categories": [
        "web"
      ],
      "icon": "scale",
      "client": {
        "es": "Estudio jurídico & corredora",
        "en": "Law firm & real-estate brokerage"
      },
      "title": {
        "es": "Plataforma Corporativa para Estudio Jurídico y Corredora de Propiedades",
        "en": "Corporate Platform for a Law Firm & Real-Estate Brokerage"
      },
      "industry": {
        "es": "Legal · Inmobiliario",
        "en": "Legal · Real estate"
      },
      "summary": {
        "es": "Sitio institucional a medida en WordPress con Custom Post Types y ACF, arquitectura responsiva sin constructores pesados.",
        "en": "Custom institutional WordPress site with Custom Post Types and ACF, responsive architecture with no heavy builders."
      },
      "challenge": {
        "es": "Unificar dos líneas de negocio —servicios legales y propiedades— en un sitio sobrio, rápido y administrable por el propio cliente.",
        "en": "Unify two business lines —legal services and properties— in a sober, fast site the client can manage on their own."
      },
      "solution": {
        "es": "Tema propio con Custom Post Types para áreas de práctica y propiedades, campos estructurados con ACF y maquetación responsiva liviana sin page builders.",
        "en": "Custom theme with Custom Post Types for practice areas and properties, structured fields with ACF and lightweight responsive layout without page builders."
      },
      "highlights": [
        {
          "es": "CPT para áreas legales y propiedades",
          "en": "CPTs for legal areas and properties"
        },
        {
          "es": "Administrable por el cliente con ACF",
          "en": "Client-managed with ACF"
        }
      ],
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "JavaScript",
        "CSS3"
      ],
      "links": {},
      "image": "projects/illustrations/legal-realestate.svg"
    },
    {
      "id": "playlist-extractor",
      "categories": [
        "ai"
      ],
      "icon": "monitor",
      "client": {
        "es": "Herramienta propia",
        "en": "In-house tool"
      },
      "title": {
        "es": "Extractor y Organizador Automatizado de Playlists Multimedia",
        "en": "Automated Multimedia Playlist Extractor & Organizer"
      },
      "industry": {
        "es": "Automatización de escritorio",
        "en": "Desktop automation"
      },
      "summary": {
        "es": "Aplicación de escritorio en Python, empaquetada como .exe independiente, para descarga masiva de listas de YouTube con clasificación automática en carpetas.",
        "en": "Python desktop app packaged as a standalone .exe for bulk downloading YouTube playlists with automatic folder classification."
      },
      "challenge": {
        "es": "Descargar y ordenar manualmente listas extensas era lento y dejaba archivos dispersos y mal nombrados.",
        "en": "Manually downloading and sorting long playlists was slow and left scattered, badly named files."
      },
      "solution": {
        "es": "Herramienta en Python que procesa listas completas, normaliza nombres y clasifica cada archivo en una estructura de carpetas; distribuida como .exe sin dependencias para el usuario final.",
        "en": "Python tool that processes full playlists, normalizes names and classifies each file into a folder structure; shipped as a dependency-free .exe for end users."
      },
      "highlights": [
        {
          "es": "Ejecutable .exe sin instalación",
          "en": "Install-free .exe"
        },
        {
          "es": "Clasificación automática en carpetas",
          "en": "Automatic folder classification"
        }
      ],
      "stack": [
        "Python",
        "PyInstaller (.exe)",
        {
          "es": "Automatización",
          "en": "Automation"
        }
      ],
      "links": {},
      "image": "projects/illustrations/playlist-extractor.svg"
    },
    {
      "id": "cnc",
      "categories": [
        "web"
      ],
      "image": "projects/cnc.webp",
      "client": "Cámara Nacional de Comercio (CNC)",
      "title": {
        "es": "Cámara Nacional de Comercio (CNC)",
        "en": "National Chamber of Commerce (CNC)"
      },
      "industry": {
        "es": "Gobierno & Institucional · Gremios",
        "en": "Government & Institutional · Trade associations"
      },
      "duration": {
        "es": "8 semanas",
        "en": "8 weeks"
      },
      "delivered": {
        "es": "Febrero 2026",
        "en": "February 2026"
      },
      "summary": {
        "es": "Portal institucional de alto tráfico para la gestión centralizada de estudios, actualidad y servicios gremiales.",
        "en": "High-traffic institutional portal for centralized management of studies, news and trade-association services."
      },
      "challenge": {
        "es": "Representar los intereses del comercio y el turismo a nivel nacional exige una infraestructura web capaz de albergar normativas, estudios económicos, comunicados oficiales y eventos de alta concurrencia sin caídas ni desorden informativo.",
        "en": "Representing commerce and tourism nationwide requires a web infrastructure able to host regulations, economic studies, official statements and high-concurrency events without downtime or information clutter."
      },
      "solution": {
        "es": "Arquitectura web robusta y escalable con navegación segregada por áreas de interés gremial. Se priorizó la accesibilidad, la velocidad de respuesta ante picos de tráfico por noticias de contingencia y una interfaz que proyecta autoridad institucional y transparencia.",
        "en": "A robust, scalable web architecture with navigation segmented by trade-interest areas, prioritizing accessibility, fast response under traffic spikes from breaking news, and an interface that conveys institutional authority and transparency."
      },
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "Tailwind CSS",
        "Linode"
      ],
      "links": {
        "live": "https://cnc.cl/",
        "case": "https://krondata.cl/proyectos/camara-nacional-de-comercio-cnc/"
      }
    },
    {
      "id": "promobility",
      "categories": [
        "web"
      ],
      "image": "projects/promobility-1.webp",
      "client": "Promobility · UCCO",
      "title": {
        "es": "Promobility",
        "en": "Promobility"
      },
      "industry": {
        "es": "Automotriz · E-commerce",
        "en": "Automotive · E-commerce"
      },
      "duration": {
        "es": "6 semanas",
        "en": "6 weeks"
      },
      "delivered": {
        "es": "Febrero 2026",
        "en": "February 2026"
      },
      "summary": {
        "es": "Plataforma de alto rendimiento visual y técnico para exhibición de catálogos y aumento de conversiones en el sector automotriz.",
        "en": "High-performance visual and technical platform for catalog display and conversion growth in the automotive sector."
      },
      "challenge": {
        "es": "La industria del motor exige dinamismo, potencia visual y respuesta inmediata. El reto: exhibir un catálogo vehicular robusto con una experiencia inmersiva, garantizando velocidad de carga y navegación fluida.",
        "en": "The motor industry demands dynamism, visual power and instant response. The challenge: showcase a robust vehicle catalog with an immersive experience while guaranteeing load speed and smooth navigation."
      },
      "solution": {
        "es": "Sitio de alto impacto visual con transiciones fluidas, fichas técnicas detalladas y optimización extrema de recursos gráficos, con un recorrido UX diseñado para acelerar el interés y potenciar las cotizaciones directas de vehículos y accesorios.",
        "en": "High-impact site with smooth transitions, detailed spec sheets and aggressive graphic optimization, with a UX journey designed to accelerate interest and drive direct quotes for vehicles and accessories."
      },
      "stack": [
        "WordPress",
        "WooCommerce",
        "PHP",
        "ACF",
        "Bootstrap",
        "JavaScript",
        "AWS",
        "Linode"
      ],
      "links": {
        "live": "https://promobility.cl/",
        "case": "https://krondata.cl/proyectos/promobility-ucco/"
      }
    },
    {
      "id": "defensoria",
      "categories": [
        "web"
      ],
      "image": "projects/defensoria.webp",
      "client": "Defensoría de la Niñez",
      "title": {
        "es": "Defensoría de la Niñez",
        "en": "Children's Ombudsman of Chile (Defensoría de la Niñez)"
      },
      "industry": {
        "es": "Gobierno & Institucional",
        "en": "Government & Institutional"
      },
      "duration": {
        "es": "6 semanas",
        "en": "6 weeks"
      },
      "delivered": {
        "es": "Mayo 2025",
        "en": "May 2025"
      },
      "summary": {
        "es": "Sitio institucional enfocado en accesibilidad universal, transparencia y comunicación cercana con la ciudadanía (incluye el Informe Anual).",
        "en": "Institutional site focused on universal accessibility, transparency and close communication with citizens (including the Annual Report)."
      },
      "challenge": {
        "es": "Un organismo de protección de derechos de la infancia necesita una web con un estándar riguroso de accesibilidad universal, máxima seguridad y un diseño que transmita empatía, rigor legal y claridad institucional.",
        "en": "A children's rights protection body needs a website with rigorous universal accessibility, maximum security and a design that conveys empathy, legal rigor and institutional clarity."
      },
      "solution": {
        "es": "Portal con enfoque inclusivo y accesible, secciones de transparencia activa, descarga de informes complejos y canales de orientación protegidos, priorizando facilidad de lectura y acceso rápido a información vital.",
        "en": "Inclusive, accessible portal with active-transparency sections, downloadable complex reports and protected guidance channels, prioritizing readability and fast access to vital information."
      },
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "Tailwind CSS",
        "Nginx",
        "AWS"
      ],
      "links": {
        "live": "https://www.defensorianinez.cl/",
        "case": "https://krondata.cl/proyectos/defensoria-de-la-ninez/"
      }
    },
    {
      "id": "agrosuper-press",
      "categories": [
        "web"
      ],
      "image": "projects/Agrosuper-SalaPrensa.webp",
      "client": "Agrosuper",
      "title": {
        "es": "Agrosuper — Sala de Prensa",
        "en": "Agrosuper — Press Room"
      },
      "industry": {
        "es": "Industria Alimentaria · Retail",
        "en": "Food industry · Retail"
      },
      "duration": {
        "es": "4 semanas",
        "en": "4 weeks"
      },
      "delivered": {
        "es": "Abril 2025",
        "en": "April 2025"
      },
      "summary": {
        "es": "Optimización y automatización del flujo de comunicación corporativa para publicar noticias a gran escala.",
        "en": "Optimization and automation of the corporate communications workflow to publish news at scale."
      },
      "challenge": {
        "es": "Centralizar la comunicación corporativa de un gigante de la industria requería eliminar la fricción operativa: transformar un flujo de publicación lento y manual en una arquitectura autónoma para grandes volúmenes de notas y actualizaciones de prensa.",
        "en": "Centralizing an industry giant's corporate communications meant removing operational friction: turning a slow, manual publishing flow into an autonomous architecture for high volumes of news and press updates."
      },
      "solution": {
        "es": "Ecosistema optimizado en WordPress con flujos editoriales dinámicos mediante posteos estructurados, para que el equipo de comunicaciones gestione y escale contenido multimedia de forma autónoma, reduciendo drásticamente los tiempos de despliegue.",
        "en": "Optimized WordPress ecosystem with dynamic editorial flows through structured posts, letting the communications team manage and scale multimedia content autonomously and drastically cutting publishing times."
      },
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "Tailwind CSS",
        "WooCommerce",
        "JavaScript",
        "Linode"
      ],
      "links": {
        "live": "https://www.agrosuper.cl/sala-de-prensa/",
        "case": "https://krondata.cl/proyectos/agrosuper-sala-de-prensa/"
      }
    },
    {
      "id": "agrosuper-newsletter",
      "categories": [
        "web"
      ],
      "image": "projects/agrosuper-1.webp",
      "client": "Agrosuper",
      "title": {
        "es": "Newsletter Agrosuper",
        "en": "Agrosuper Newsletter"
      },
      "industry": {
        "es": "Industria Alimentaria · Comunicación interna",
        "en": "Food industry · Internal comms"
      },
      "duration": {
        "es": "2 semanas",
        "en": "2 weeks"
      },
      "delivered": {
        "es": "Octubre 2024",
        "en": "October 2024"
      },
      "summary": {
        "es": "Boletín digital optimizado para potenciar el engagement corporativo y la comunicación interna multicanal.",
        "en": "Digital bulletin optimized to boost corporate engagement and multichannel internal communication."
      },
      "challenge": {
        "es": "Mantener enganchada a una audiencia corporativa vía correo exige precisión en el diseño y compatibilidad multiplataforma: una estructura modular legible tanto en móviles como en clientes de escritorio corporativos.",
        "en": "Keeping a corporate audience engaged by email demands design precision and cross-platform compatibility: a modular structure readable on mobile and corporate desktop clients alike."
      },
      "solution": {
        "es": "Template de newsletter tipo landing responsivo, alineado al manual de marca y optimizado contra filtros de spam para maximizar apertura y lectura, con módulos que facilitan la inserción rápida de contenidos por el equipo interno.",
        "en": "Responsive landing-style newsletter template aligned with brand guidelines and optimized against spam filters to maximize opens and reads, with modules for quick content insertion by the internal team."
      },
      "stack": [
        "HTML5",
        "Bootstrap",
        "JavaScript",
        "Linode"
      ],
      "links": {
        "live": "https://www.agrosuper.cl/clientes/newsletter/",
        "case": "https://krondata.cl/proyectos/newsletter-agrosuper/"
      }
    },
    {
      "id": "cyc",
      "categories": [
        "web"
      ],
      "image": "projects/cyc.webp",
      "client": "C&C Consultores",
      "title": {
        "es": "C&C Consultores (OTEC)",
        "en": "C&C Consultores (Training firm)"
      },
      "industry": {
        "es": "Educación · Capacitación",
        "en": "Education · Corporate training"
      },
      "duration": {
        "es": "4 semanas",
        "en": "4 weeks"
      },
      "delivered": {
        "es": "Septiembre 2025",
        "en": "September 2025"
      },
      "summary": {
        "es": "Plataforma corporativa de alta gama para proyectar autoridad, confianza y captar leads en el sector educacional.",
        "en": "Premium corporate platform to project authority and trust and capture leads in the education sector."
      },
      "challenge": {
        "es": "En el mundo de las OTEC y la consultoría, la autoridad y la precisión lo son todo: la firma necesitaba una web que reflejara su especialización y convirtiera visitantes corporativos en clientes de alto valor.",
        "en": "In training and consulting, authority and precision are everything: the firm needed a site reflecting its expertise and turning corporate visitors into high-value clients."
      },
      "solution": {
        "es": "Portal sobrio y de alto rendimiento con jerarquía visual orientada a la conversión, llamadas a la acción estratégicas y diseño responsive que proyecta solidez y profesionalismo.",
        "en": "A sober, high-performance portal with conversion-oriented visual hierarchy, strategic calls to action and responsive design that conveys solidity and professionalism."
      },
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "JavaScript",
        "Linode"
      ],
      "links": {
        "live": "https://consultorescyc.cl/",
        "case": "https://krondata.cl/proyectos/cyc-consultores/"
      }
    },
    {
      "id": "huelen",
      "categories": [
        "web"
      ],
      "image": "projects/huelen2.webp",
      "client": "Colegio Huelen",
      "title": {
        "es": "Colegio Huelen",
        "en": "Colegio Huelen (School)"
      },
      "industry": {
        "es": "Educación",
        "en": "Education"
      },
      "duration": {
        "es": "5 semanas",
        "en": "5 weeks"
      },
      "delivered": {
        "es": "Agosto 2024",
        "en": "August 2024"
      },
      "summary": {
        "es": "Modernización de la experiencia digital institucional para fortalecer la conexión con familias y optimizar la admisión.",
        "en": "Modernized institutional digital experience to strengthen ties with families and streamline admissions."
      },
      "challenge": {
        "es": "Proyectar excelencia académica y calidez desde el primer clic, facilitando el acceso a información de admisión y programas pedagógicos sin saturar la navegación.",
        "en": "Convey academic excellence and warmth from the first click, easing access to admissions and academic program information without cluttering navigation."
      },
      "solution": {
        "es": "Interfaz moderna, limpia y altamente receptiva (UX/UI optimizada), enfocada en claridad informativa y conversión de admisiones, con una arquitectura de contenidos intuitiva.",
        "en": "A modern, clean, highly responsive interface (optimized UX/UI) focused on information clarity and admissions conversion, with an intuitive content architecture."
      },
      "stack": [
        "WordPress",
        "PHP",
        "ACF",
        "JavaScript",
        "Nginx",
        "Linode"
      ],
      "links": {
        "live": "https://huelen.cl/",
        "case": "https://krondata.cl/proyectos/colegio-huelen/"
      }
    },
    {
      "id": "vthome",
      "categories": [
        "web",
        "erp"
      ],
      "image": "vthome.jpg",
      "client": "vthome SPA",
      "title": {
        "es": "Sistema de Gestión de Clientes y Ventas",
        "en": "Customer & Sales Management System"
      },
      "industry": {
        "es": "Telecomunicaciones · Servicios",
        "en": "Telecom · Services"
      },
      "summary": {
        "es": "Sistema CRUD para gestionar clientes, productos, suscripciones y ventas, desarrollado con Django bajo arquitectura MVC y desplegado en AWS.",
        "en": "CRUD system to manage customers, products, subscriptions and sales, built with Django on an MVC architecture and deployed on AWS."
      },
      "challenge": {
        "es": "El negocio controlaba clientes, vencimientos y ventas en planillas dispersas, sin trazabilidad ni alertas.",
        "en": "The business tracked customers, renewals and sales in scattered spreadsheets with no traceability or alerts."
      },
      "solution": {
        "es": "Aplicación web en Django + PostgreSQL con módulos de clientes, productos y ventas, interfaz responsiva y despliegue en AWS.",
        "en": "Django + PostgreSQL web app with customer, product and sales modules, a responsive UI and AWS deployment."
      },
      "stack": [
        "Python",
        "Django",
        "PostgreSQL",
        "Bootstrap",
        "Tailwind CSS",
        "AWS"
      ],
      "links": {
        "repo": "https://github.com/FovCruz/gestion-clientes"
      }
    }
  ],
  "experience": [
    {
      "id": "proexsi",
      "current": false,
      "role": {
        "es": "Administrador de Sistemas & Analista de Soporte N2/N3 — ERP Municipal",
        "en": "Systems Administrator & L2/L3 Support Analyst — Municipal ERP"
      },
      "company": "Proexsi",
      "org": {
        "es": "Municipalidad de Quillota",
        "en": "Municipality of Quillota"
      },
      "period": {
        "es": "Oct. 2024 – Dic. 2025",
        "en": "Oct 2024 – Dec 2025"
      },
      "mode": {
        "es": "Híbrido / Remoto",
        "en": "Hybrid / Remote"
      },
      "summary": {
        "es": "Estuve a cargo de la operación y estabilidad del ERP Municipal Proexsi en los módulos que sostienen la gestión financiera y administrativa del municipio.",
        "en": "In charge of the operation and stability of the Proexsi Municipal ERP across the modules that sustain the municipality’s financial and administrative management."
      },
      "achievements": [
        {
          "es": "Administración integral del ERP en módulos críticos —Tesorería, Contabilidad, Egresos, RR.HH., Adquisiciones, Órdenes de Compra, Juzgado y Patentes— bajo estándares ITIL v4 y SLA.",
          "en": "End-to-end ERP administration across critical modules —Treasury, Accounting, Expenditures, HR, Procurement, Purchase Orders, Local Court and Business Licenses— under ITIL v4 standards and SLAs."
        },
        {
          "es": "Diagnóstico y depuración de datos e integraciones con consultas complejas en SQL Server (T-SQL), Oracle (PL/SQL), PostgreSQL y Web Enabler (ClearPath MCP).",
          "en": "Data and integration troubleshooting through complex queries in SQL Server (T-SQL), Oracle (PL/SQL), PostgreSQL and Web Enabler (ClearPath MCP)."
        },
        {
          "es": "Administración de servidores Linux/Windows, Nginx y DNS, con seguridad perimetral (UFW, Fail2Ban, llaves SSH, túneles VPN).",
          "en": "Linux/Windows server, Nginx and DNS administration with perimeter security (UFW, Fail2Ban, SSH keys, VPN tunnels)."
        },
        {
          "es": "Automatización RPA con UiPath + OCR en Python para la carga mensual de la UF en el sistema legacy COBOL: de 2 horas a 8 minutos (−93,33%).",
          "en": "RPA automation with UiPath + Python OCR for the monthly UF load into the legacy COBOL system: from 2 hours to 8 minutes (−93.33%)."
        },
        {
          "es": "Despliegue de la base de conocimientos wiki.fcruz.dev (BookStack) con runbooks y procedimientos para soporte N2/N3.",
          "en": "Rolled out the wiki.fcruz.dev knowledge base (BookStack) with runbooks and procedures for L2/L3 support."
        }
      ],
      "metrics": [
        {
          "value": "8",
          "label": {
            "es": "módulos críticos",
            "en": "critical modules"
          }
        },
        {
          "value": "−93%",
          "label": {
            "es": "tiempo en carga UF",
            "en": "UF load time"
          }
        },
        {
          "value": "ITIL v4",
          "label": {
            "es": "gestión por SLA",
            "en": "SLA-driven"
          }
        }
      ],
      "stack": [
        "Proexsi ERP",
        "SQL Server",
        "Oracle PL/SQL",
        "PostgreSQL",
        "ClearPath MCP",
        "Linux",
        "Windows Server",
        "Nginx",
        "UiPath",
        "Python",
        "BookStack"
      ]
    },
    {
      "id": "krondata",
      "current": true,
      "role": {
        "es": "Arquitecto de Soluciones Cloud, Full-Stack e IA — Consultoría",
        "en": "Cloud, Full-Stack & AI Solutions Architect — Consulting"
      },
      "company": "Krondata",
      "org": {
        "es": "Consultoría y desarrollo tecnológico · krondata.cl",
        "en": "Technology consulting & development · krondata.cl"
      },
      "link": "https://krondata.cl",
      "period": {
        "es": "Ene. 2022 – Actualidad",
        "en": "Jan 2022 – Present"
      },
      "mode": {
        "es": "Remoto",
        "en": "Remote"
      },
      "summary": {
        "es": "Consultoría y desarrollo tecnológico a medida: arquitectura cloud, plataformas web y automatización inteligente para instituciones y empresas.",
        "en": "Custom technology consulting and development: cloud architecture, web platforms and intelligent automation for institutions and companies."
      },
      "achievements": [
        {
          "es": "Diseño de arquitectura cloud multi-VPS (Hetzner, Linode, AWS) con Docker, Nginx, Cloudflare y CI/CD con GitHub Actions.",
          "en": "Designed multi-VPS cloud architecture (Hetzner, Linode, AWS) with Docker, Nginx, Cloudflare and GitHub Actions CI/CD."
        },
        {
          "es": "Automatización de procesos con n8n, Python, UiPath y Gotenberg, e integración de agentes de IA (Gemini, Claude, RAG con pgvector).",
          "en": "Process automation with n8n, Python, UiPath and Gotenberg, plus AI agent integration (Gemini, Claude, RAG on pgvector)."
        },
        {
          "es": "Desarrollo Full-Stack de aplicativos, APIs REST con JWT y plataformas web para C&C Consultores, Taller Digital, Newsletter Agrosuper, Defensoría de la Niñez, CNC, Promobility, UCCO y vthome SPA.",
          "en": "Full-stack development of apps, JWT-secured REST APIs and web platforms for C&C Consultores, Taller Digital, Agrosuper Newsletter, Defensoría de la Niñez, CNC, Promobility, UCCO and vthome SPA."
        },
        {
          "es": "Observabilidad propia (MON-01/MON-02/ALERT-01) con PostgreSQL y alertas en tiempo real vía Telegram.",
          "en": "In-house observability (MON-01/MON-02/ALERT-01) with PostgreSQL and real-time Telegram alerts."
        }
      ],
      "metrics": [
        {
          "value": "+30",
          "label": {
            "es": "proyectos entregados",
            "en": "projects delivered"
          }
        },
        {
          "value": "3",
          "label": {
            "es": "proveedores cloud",
            "en": "cloud providers"
          }
        },
        {
          "value": "5.0★",
          "label": {
            "es": "valoración de clientes",
            "en": "client rating"
          }
        }
      ],
      "stack": [
        "AWS",
        "Hetzner",
        "Linode",
        "Docker",
        "n8n",
        "Python",
        "PHP",
        "React",
        "Gemini API",
        "Claude API",
        "pgvector",
        "GitHub Actions"
      ]
    },
    {
      "id": "ine",
      "current": false,
      "role": {
        "es": "Analista TI de Soporte Regional & Gestión Operativa",
        "en": "Regional IT Support & Operations Analyst"
      },
      "company": {
        "es": "Instituto Nacional de Estadísticas (INE)",
        "en": "National Statistics Institute of Chile (INE)"
      },
      "org": {
        "es": "Dirección Regional V Región · Provincias de Quillota y Petorca",
        "en": "Valparaíso Regional Office · Quillota & Petorca provinces"
      },
      "period": {
        "es": "Ene. 2024 – Sept. 2024",
        "en": "Jan 2024 – Sep 2024"
      },
      "mode": {
        "es": "Híbrido / Terreno",
        "en": "Hybrid / Field"
      },
      "summary": {
        "es": "Soporte y coordinación técnica en terreno para el Proyecto Censo en dos provincias de la Región de Valparaíso.",
        "en": "Field technical support and coordination for the national Census project across two provinces of the Valparaíso Region."
      },
      "achievements": [
        {
          "es": "Coordinación operativa del equipo técnico del Proyecto Censo en las provincias de Quillota y Petorca.",
          "en": "Operational coordination of the Census project technical team in the Quillota and Petorca provinces."
        },
        {
          "es": "Trazabilidad logística regional del equipamiento tecnológico por comuna (asignación, recambio y devolución).",
          "en": "Regional logistics traceability of technology equipment by municipality (assignment, replacement and return)."
        },
        {
          "es": "Control de incidencias y cumplimiento de SLA mediante Jira Service Desk, GLPI y Zoho Desk.",
          "en": "Incident control and SLA compliance using Jira Service Desk, GLPI and Zoho Desk."
        }
      ],
      "metrics": [
        {
          "value": "2",
          "label": {
            "es": "provincias",
            "en": "provinces"
          }
        },
        {
          "value": "SLA",
          "label": {
            "es": "control de incidencias",
            "en": "incident control"
          }
        }
      ],
      "stack": [
        "Jira Service Desk",
        "GLPI",
        "Zoho Desk",
        "Windows",
        {
          "es": "Gestión de activos TI",
          "en": "IT asset management"
        }
      ]
    },
    {
      "id": "zeke",
      "current": false,
      "role": {
        "es": "Analista de Continuidad Operacional & Monitoreo 24/7 (N1/N2)",
        "en": "Operational Continuity & 24/7 Monitoring Analyst (L1/L2)"
      },
      "company": "Zeke Integradores de Sistemas",
      "org": {
        "es": "Centro de monitoreo",
        "en": "Monitoring center"
      },
      "period": {
        "es": "Dic. 2020 – Mar. 2023",
        "en": "Dec 2020 – Mar 2023"
      },
      "mode": {
        "es": "Remoto / Turnos 24x7",
        "en": "Remote / 24x7 shifts"
      },
      "summary": {
        "es": "Monitoreo proactivo de infraestructura y aplicaciones transaccionales de clientes en régimen 24x7.",
        "en": "Proactive monitoring of client infrastructure and transactional applications on a 24x7 schedule."
      },
      "achievements": [
        {
          "es": "Monitoreo proactivo 24/7 de infraestructura Linux/Windows y aplicaciones transaccionales con Nagios y Zabbix.",
          "en": "Proactive 24/7 monitoring of Linux/Windows infrastructure and transactional applications with Nagios and Zabbix."
        },
        {
          "es": "Diagnóstico inicial de bases de datos y servicios, con escalamiento crítico hacia N2/N3 y War Room.",
          "en": "First-pass database and service diagnostics, with critical escalation to L2/L3 and the War Room."
        },
        {
          "es": "Registro y seguimiento de incidentes para asegurar la continuidad operacional de los servicios monitoreados.",
          "en": "Incident logging and follow-up to ensure operational continuity of monitored services."
        }
      ],
      "metrics": [
        {
          "value": "24/7",
          "label": {
            "es": "continuidad",
            "en": "continuity"
          }
        }
      ],
      "stack": [
        "Nagios",
        "Zabbix",
        "Linux",
        "Windows Server",
        "SQL",
        "ITSM"
      ]
    },
    {
      "id": "andres-bello",
      "current": false,
      "role": {
        "es": "Coordinador Zonal de Operaciones & Plataformas",
        "en": "Zonal Operations & Platforms Coordinator"
      },
      "company": {
        "es": "Centro de Estudios Andrés Bello (OTEC)",
        "en": "Centro de Estudios Andrés Bello (training provider)"
      },
      "org": {
        "es": "Sede Viña del Mar",
        "en": "Viña del Mar campus"
      },
      "period": {
        "es": "Ene. 2020 – Abr. 2023",
        "en": "Jan 2020 – Apr 2023"
      },
      "mode": {
        "es": "Presencial",
        "en": "On-site"
      },
      "summary": {
        "es": "Dirección operativa integral de la sede, con foco en indicadores, plataformas y coordinación de equipos docentes.",
        "en": "Full operational management of the campus, focused on KPIs, platforms and coordination of teaching teams."
      },
      "achievements": [
        {
          "es": "Dirección operativa integral de sede y coordinación de equipos docentes.",
          "en": "Full operational management of the campus and coordination of teaching teams."
        },
        {
          "es": "Control presupuestario y reportería ejecutiva de KPIs: matrícula, retención y morosidad.",
          "en": "Budget control and executive KPI reporting: enrollment, retention and delinquency."
        },
        {
          "es": "Administración de la intranet y de la plataforma REUF/SENCE.",
          "en": "Administration of the intranet and the REUF/SENCE platform."
        }
      ],
      "metrics": [
        {
          "value": "KPI",
          "label": {
            "es": "reportería ejecutiva",
            "en": "executive reporting"
          }
        }
      ],
      "stack": [
        "REUF / SENCE",
        "Intranet",
        {
          "es": "Excel avanzado",
          "en": "Advanced Excel"
        },
        {
          "es": "Reportería KPI",
          "en": "KPI reporting"
        }
      ]
    },
    {
      "id": "cge",
      "current": false,
      "role": {
        "es": "Coordinador de Plataforma & Operaciones de Servicio",
        "en": "Service Platform & Operations Coordinator"
      },
      "company": "CGE",
      "org": {
        "es": "Plataforma de Atención",
        "en": "Customer Service Platform"
      },
      "period": {
        "es": "2017 – 2020",
        "en": "2017 – 2020"
      },
      "mode": {
        "es": "Presencial",
        "en": "On-site"
      },
      "summary": {
        "es": "Supervisión en tiempo real de la operación de la plataforma de atención de una de las principales distribuidoras eléctricas del país.",
        "en": "Real-time supervision of the customer-service platform operation for one of Chile’s main electricity distributors."
      },
      "achievements": [
        {
          "es": "Supervisión en tiempo real (Citrix) de indicadores operativos: TMO, adherencia, SLA y tráfico.",
          "en": "Real-time supervision (Citrix) of operating indicators: AHT, adherence, SLA and traffic."
        },
        {
          "es": "Planificación de turnos y evaluación de desempeño del equipo de atención.",
          "en": "Shift planning and performance evaluation of the service team."
        },
        {
          "es": "Reportería ejecutiva del nivel de servicio para la toma de decisiones.",
          "en": "Executive service-level reporting for decision making."
        }
      ],
      "metrics": [
        {
          "value": "SLA",
          "label": {
            "es": "nivel de servicio",
            "en": "service level"
          }
        }
      ],
      "stack": [
        "Citrix",
        "WFM",
        {
          "es": "Reportería",
          "en": "Reporting"
        },
        {
          "es": "Gestión de KPIs",
          "en": "KPI management"
        }
      ]
    }
  ],
  "skillAreas": [
    {
      "key": "cloud",
      "icon": "cloud",
      "title": {
        "es": "Cloud, Infraestructura & DevOps",
        "en": "Cloud, Infrastructure & DevOps"
      },
      "description": {
        "es": "Diseño, despliegue y endurecimiento de infraestructura en la nube y servidores Linux.",
        "en": "Design, deployment and hardening of cloud infrastructure and Linux servers."
      },
      "items": [
        "AWS (EC2, S3, RDS, VPC, IAM, Route 53)",
        "Hetzner Cloud",
        "Linode / Akamai",
        "Linux (Debian / Ubuntu)",
        "Docker & Docker Compose",
        {
          "es": "Nginx (Proxy Inverso)",
          "en": "Nginx (Reverse Proxy)"
        },
        "Apache",
        "Cloudflare",
        "SSL/TLS",
        "Hardening (UFW, Fail2Ban, SSH, VPN)",
        "CI/CD (GitHub Actions, Vercel)",
        "Nagios",
        "Zabbix"
      ]
    },
    {
      "key": "ai",
      "icon": "bot",
      "title": {
        "es": "Automatización, RPA & Inteligencia Artificial",
        "en": "Automation, RPA & Artificial Intelligence"
      },
      "description": {
        "es": "Robots, flujos e integraciones con IA que eliminan trabajo manual y errores.",
        "en": "Robots, workflows and AI integrations that remove manual work and errors."
      },
      "items": [
        "n8n",
        "UiPath (RPA)",
        {
          "es": "OCR con Python",
          "en": "Python OCR"
        },
        "RAG (pgvector)",
        "Google Gemini API",
        "Claude API",
        "Gotenberg",
        "Resend API",
        "Power Automate",
        "Power BI"
      ]
    },
    {
      "key": "backend",
      "icon": "database",
      "title": {
        "es": "Back-End & Bases de Datos",
        "en": "Back-End & Databases"
      },
      "description": {
        "es": "APIs, lógica de negocio y bases de datos relacionales en entornos modernos y legacy.",
        "en": "APIs, business logic and relational databases in modern and legacy environments."
      },
      "items": [
        "Python (Django, FastAPI)",
        "PHP (Laravel, WordPress: Custom Themes / CPT / ACF)",
        "APIs RESTful",
        "JWT",
        "PostgreSQL",
        "SQL Server (T-SQL)",
        "Oracle (PL/SQL)",
        "MySQL / MariaDB",
        "ClearPath MCP"
      ]
    },
    {
      "key": "frontend",
      "icon": "code",
      "title": {
        "es": "Front-End & UI/UX",
        "en": "Front-End & UI/UX"
      },
      "description": {
        "es": "Interfaces rápidas, accesibles y responsivas con frameworks actuales.",
        "en": "Fast, accessible and responsive interfaces with current frameworks."
      },
      "items": [
        "React",
        "Next.js",
        "Vue.js",
        "JavaScript (ES6+)",
        "TypeScript",
        "HTML5",
        "CSS3",
        "Tailwind CSS",
        "Bootstrap 5",
        "Figma",
        {
          "es": "Diseño responsivo",
          "en": "Responsive design"
        },
        {
          "es": "Accesibilidad",
          "en": "Accessibility"
        }
      ]
    },
    {
      "key": "itsm",
      "icon": "gauge",
      "title": {
        "es": "Gestión TI, Gobernanza & Metodologías",
        "en": "IT Management, Governance & Methodologies"
      },
      "description": {
        "es": "Operación de servicios medible: SLAs, mesas de ayuda, documentación y mejora continua.",
        "en": "Measurable service operations: SLAs, service desks, documentation and continuous improvement."
      },
      "items": [
        "ITIL v4",
        {
          "es": "Gestión de SLA & KPIs",
          "en": "SLA & KPI management"
        },
        "ITSM (Jira Service Desk, GLPI, Zoho Desk, ServiceDesk Plus, SGI)",
        {
          "es": "Metodologías Ágiles",
          "en": "Agile methodologies"
        },
        {
          "es": "BookStack / Documentación técnica",
          "en": "BookStack / Technical documentation"
        },
        "Odoo ERP",
        "Proexsi ERP"
      ]
    }
  ],
  "education": [
    {
      "id": "duoc",
      "type": "degree",
      "logo": "logos/inst/duoc-uc.svg",
      "issuer": "Duoc UC",
      "hours": {
        "es": "8 semestres",
        "en": "8 semesters"
      },
      "description": {
        "es": "Formación en ingeniería de software, bases de datos, redes, infraestructura y gestión de proyectos TI, con titulación profesional.",
        "en": "Training in software engineering, databases, networking, infrastructure and IT project management, with professional degree."
      },
      "title": {
        "es": "Ingeniería en Computación e Informática (Titulado)",
        "en": "B.Eng. in Computer & Information Systems (Graduated)"
      },
      "institution": {
        "es": "Instituto Profesional Duoc UC · Sede Viña del Mar",
        "en": "Duoc UC Professional Institute · Viña del Mar campus"
      },
      "date": {
        "es": "Mar. 2019 – Dic. 2023",
        "en": "Mar 2019 – Dec 2023"
      },
      "verify": null
    },
    {
      "id": "cloud-arch",
      "type": "cert",
      "logo": "logos/inst/cloud-arch-20261215012410.webp",
      "imageScale": 1.15,
      "imageOffsetX": 0,
      "imageOffsetY": 0,
      "issuer": "Talento Digital · SENCE",
      "hours": "184 h",
      "description": {
        "es": "Diseño de arquitecturas en la nube: cómputo, redes (VPC), almacenamiento, bases de datos gestionadas, IAM, alta disponibilidad y costos.",
        "en": "Cloud architecture design: compute, networking (VPC), storage, managed databases, IAM, high availability and cost management."
      },
      "title": {
        "es": "Arquitectura Cloud — Especialidad (184 h)",
        "en": "Cloud Architecture — Specialization (184 h)"
      },
      "institution": {
        "es": "Talento Digital para Chile · Desafío Latam · SENCE",
        "en": "Talento Digital para Chile · Desafío Latam · SENCE"
      },
      "date": {
        "es": "Emitido: 01 Dic. 2025",
        "en": "Issued: Dec 1, 2025"
      },
      "verify": "https://www.acreditta.com/credential/4d9bf17b-9f7b-42e9-9b7d-dea9ce54d98b?utm_source=copy&resource_type=badge&resource=4d9bf17b-9f7b-42e9-9b7d-dea9ce54d98b"
    },
    {
      "id": "fullstack-python",
      "type": "cert",
      "logo": "logos/inst/fullstack-python-20261215012449.webp",
      "imageScale": 1.1,
      "imageOffsetX": 0,
      "imageOffsetY": 0,
      "issuer": "Talento Digital · SENCE",
      "hours": "428 h",
      "description": {
        "es": "Desarrollo de aplicaciones web completas con Python y Django: modelado de datos, APIs, autenticación, front-end y despliegue.",
        "en": "Full web application development with Python and Django: data modeling, APIs, authentication, front-end and deployment."
      },
      "title": {
        "es": "Bootcamp Desarrollo de Aplicaciones Full Stack Python Trainee (428 h)",
        "en": "Full Stack Python Application Development Bootcamp (428 h)"
      },
      "institution": {
        "es": "Talento Digital para Chile · Desafío Latam · SENCE",
        "en": "Talento Digital para Chile · Desafío Latam · SENCE"
      },
      "date": {
        "es": "Emitido: 05 Nov. 2024",
        "en": "Issued: Nov 5, 2024"
      },
      "verify": "https://www.acreditta.com/credential/57c58860-fd18-46b3-ad55-846a9d29057a?utm_source=copy&resource_type=badge&resource=57c58860-fd18-46b3-ad55-846a9d29057a"
    },
    {
      "id": "oracle-one",
      "type": "cert",
      "logo": "logos/inst/oracle-one-20261215012331.webp",
      "issuer": "Oracle · Alura Latam",
      "hours": "26 h",
      "description": {
        "es": "Agilidad empresarial: marcos ágiles, gestión de equipos y mejora continua dentro del programa Oracle Next Education.",
        "en": "Business agility: agile frameworks, team management and continuous improvement within the Oracle Next Education program."
      },
      "title": {
        "es": "Formación Business Agility G5 – ONE (26 h)",
        "en": "Business Agility Program G5 – ONE (26 h)"
      },
      "institution": {
        "es": "Oracle Next Education + Alura Latam",
        "en": "Oracle Next Education + Alura Latam"
      },
      "date": {
        "es": "Concluido: 12 Jun. 2023",
        "en": "Completed: Jun 12, 2023"
      },
      "verify": "https://app.aluracursos.com/degree/certificate/674eeb31-7b47-494f-96ce-662b11ebbeda"
    }
  ],
  "techTicker": [
    [
      "amazonwebservices",
      "AWS"
    ],
    [
      "python",
      "Python"
    ],
    [
      "react",
      "React"
    ],
    [
      "docker",
      "Docker"
    ],
    [
      "n8n",
      "n8n"
    ],
    [
      "postgresql",
      "PostgreSQL"
    ],
    [
      "linux",
      "Linux"
    ],
    [
      "uipath",
      "UiPath"
    ],
    [
      "laravel",
      "Laravel"
    ],
    [
      "nextdotjs",
      "Next.js"
    ],
    [
      "cloudflare",
      "Cloudflare"
    ],
    [
      "nginx",
      "Nginx"
    ],
    [
      "git",
      "Git"
    ],
    [
      "typescript",
      "TypeScript"
    ],
    [
      "googlegemini",
      "Gemini"
    ],
    [
      "claude",
      "Claude"
    ],
    [
      "wordpress",
      "WordPress"
    ],
    [
      "tailwindcss",
      "Tailwind CSS"
    ]
  ],
  "i18n": {
    "es": {
      "projects.lead": "Casos reales y proyectos propios en producción, utilizando diversas tecnologías agrupados por área. Selecciona una categoría y navega por las páginas."
    },
    "en": {}
  }
};

export default content;
