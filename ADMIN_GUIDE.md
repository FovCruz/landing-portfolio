# Modo administrador (`/login_admin`)

Edita el sitio sobre sí mismo y publica los cambios con un commit automático a GitHub, que dispara el redeploy de Vercel (unos 45 s).

## Configuración en 4 pasos

1. **Crea un token de GitHub (fine-grained).**
   GitHub → *Settings* → *Developer settings* → *Personal access tokens* → **Fine-grained tokens** → *Generate new token*.
   - *Repository access*: **Only select repositories** → `FovCruz/landing-portfolio`.
   - *Permissions* → *Repository permissions* → **Contents: Read and write** (no hace falta ningún otro permiso).
   - Ponle una fecha de expiración (por ejemplo, 90 días) y copia el token (`github_pat_…`).

2. **Genera los hashes SHA-256 de tu usuario y de tu contraseña** (el usuario va en minúsculas):

   ```bash
   node -e "const c=require('crypto');const h=s=>c.createHash('sha256').update(s).digest('hex');console.log('USER_HASH='+h(process.argv[1].trim().toLowerCase()));console.log('PASS_HASH='+h(process.argv[2]))" "tu-usuario@ejemplo.com" "una frase larga de cuatro o más palabras"
   ```

3. **Configura las variables en Vercel** (*Project* → *Settings* → *Environment Variables*, entorno *Production*):

   | Variable | Valor |
   | --- | --- |
   | `REACT_APP_ADMIN_USER_HASH` | el `USER_HASH` del paso 2 (o `REACT_APP_ADMIN_USER` con el usuario en texto plano) |
   | `REACT_APP_ADMIN_PASS_HASH` | el `PASS_HASH` del paso 2 |
   | `REACT_APP_ADMIN_REPO` *(opcional)* | `FovCruz/landing-portfolio` (valor por defecto) |
   | `REACT_APP_ADMIN_BRANCH` *(opcional)* | `main` (valor por defecto) |

   Luego haz **Redeploy**: las variables `REACT_APP_*` se incrustan al compilar.

4. **Entra a `https://fcruz.vercel.app/login_admin`** con tu usuario, tu contraseña y, opcionalmente, el token. Si no lo pegas al entrar, el sitio te lo pide al publicar. Edita y luego pulsa **Guardar y Publicar en Vivo**.

## Qué se puede editar

- **Textos inline:** los textos con borde punteado se editan con un clic y se guardan al salir del campo (`Esc` cancela). Se edita el idioma activo; para el otro idioma, cambia la bandera.
- **Perfil completo:** desde *Editar perfil completo* en el hero.
- **Foto de perfil:** se sube desde *Cambiar foto de perfil*.
- **CV en PDF:** desde el visor de CV, en modo edición, puedes reemplazar el PDF en ES o en EN. *Generar PDF desde los datos* abre la impresión de la vista interactiva (elige *Guardar como PDF*) para luego subir ese archivo.
- **Colecciones:**
  - Proyectos: agregar, editar, reordenar y eliminar.
  - Experiencia: agregar, editar, reordenar y eliminar.
  - Certificaciones: agregar, editar, reordenar y eliminar.
  - Tecnologías por subárea: agregar y eliminar.
  - Canales de contacto y redes sociales: agregar, editar, reordenar y eliminar.
- **Previsualizar Cambios:** muestra el sitio limpio, tal como lo verá el público.
- **Exportar respaldo JSON / Importar JSON:** copia local del contenido.

## Cómo funciona

- Todo el contenido vive en `src/data/content.js`. El borrador se guarda en tu navegador (en `localStorage`); las imágenes y los PDF pendientes se guardan en IndexedDB.
- Al publicar se crea **un solo commit** con `src/data/content.js` y los archivos nuevos en `public/`. Si alguien empujó otro commit entretanto, GitHub lo rechaza y no se pisa nada.
- Las fotos y capturas se convierten a WebP y se redimensionan antes de subirlas.
- El CV del script `npm run cv` se sigue generando desde los mismos datos.

## Seguridad

- **El token solo se guarda en `sessionStorage`** y se borra al cerrar la pestaña o la sesión; nunca queda en el repositorio. La sesión del editor expira a las 8 horas.
- **La protección real es el token.** La validación de usuario y contraseña ocurre en el navegador y los hashes viajan en el bundle público. Sin un token con permiso de escritura, nadie puede modificar el sitio publicado. Usa una contraseña larga (una frase) y renueva el token periódicamente.
- **Sin variables configuradas en producción**, el acceso exige un token válido con permiso de escritura sobre el repositorio.
- **En local** (`npm start`) sin variables, el acceso es `admin` / `admin`.

## Formulario de contacto (Resend)

El formulario envía a la función serverless `api/contact.js`, que reenvía cada mensaje por la API de [Resend](https://resend.com) con `reply_to` apuntando al correo del visitante (respondes directo desde tu bandeja). Configura en Vercel → **Settings → Environment Variables** y haz **Redeploy**:

| Variable | Obligatoria | Valor |
| --- | --- | --- |
| `RESEND_API_KEY` | Sí | API key de Resend (`re_…`), con permiso *Sending access*. |
| `CONTACT_TO_EMAIL` | No | Bandeja que recibe los mensajes (por defecto `fov.cruz@gmail.com`; acepta varias separadas por coma). |
| `CONTACT_FROM_EMAIL` | No | Remitente (por defecto `Portafolio Fabian Cruz <portafolio@krondata.cl>`). El dominio debe estar verificado en Resend → Domains. |
| `N8N_CONTACT_WEBHOOK_URL` | No | URL de producción del webhook de n8n (ver la sección siguiente). |
| `N8N_WEBHOOK_SECRET` | No | Clave compartida que se envía en la cabecera `X-Webhook-Secret` para que n8n rechace llamadas ajenas. |

- Antispam: campo *honeypot* oculto, validación de formato de correo y límites de largo en el servidor.
- Si falta `RESEND_API_KEY`, la función responde error y el sitio muestra el mensaje de "no se pudo enviar".
- En local, `npm start` no ejecuta las funciones de `api/`; usa `vercel dev` para probar el formulario.

## Alertas en Telegram con n8n

Cada mensaje del formulario puede llegarte al instante por Telegram. `api/contact.js` envía este JSON por `POST` a `N8N_CONTACT_WEBHOOK_URL`:

```json
{
  "source": "portfolio-fcruz",
  "name": "Ana Pérez",
  "email": "ana@empresa.cl",
  "message": "Hola, quisiera cotizar…",
  "lang": "es",
  "timestamp": "2026-12-15T10:32:04-03:00",
  "timestampText": "15 de diciembre de 2026, 10:32",
  "timestampUtc": "2026-12-15T13:32:04.000Z"
}
```

`timestamp` va en hora de Chile (`America/Santiago`, con el desfase real de verano o invierno). Si existe `N8N_WEBHOOK_SECRET`, la petición incluye la cabecera `X-Webhook-Secret`. El aviso tiene 3 segundos de límite: si n8n falla o tarda, el correo por Resend se envía igual.

### 1. Crear el bot de Telegram

1. En Telegram, abre **@BotFather**, envía `/newbot` y sigue los pasos. Copia el **token** del bot.
2. Escríbele cualquier mensaje a tu bot (si no, no puede escribirte).
3. Obtén tu **Chat ID**: abre `https://api.telegram.org/bot<TOKEN>/getUpdates` en el navegador y copia `result[0].message.chat.id`. Para un grupo, agrega el bot al grupo y repite (el ID de un grupo empieza con `-`).

### 2. Workflow de 2 nodos en n8n

1. **Webhook** (nodo disparador)
   - *HTTP Method:* `POST` · *Path:* por ejemplo `portfolio-contacto` · *Respond:* `Immediately`.
   - *Authentication:* `Header Auth` → crea una credencial con *Name* `X-Webhook-Secret` y *Value* igual a `N8N_WEBHOOK_SECRET`. (Si no usarás secreto, deja `None`.)
2. **Telegram** → *Send Message*
   - *Credential:* crea una credencial *Telegram API* con el token de @BotFather.
   - *Chat ID:* tu Chat ID.
   - *Text* (modo expresión):

     ```
     📩 Nuevo contacto desde el portafolio
     👤 {{ $json.body.name }}
     ✉️ {{ $json.body.email }}
     🕒 {{ $json.body.timestampText }}

     {{ $json.body.message }}
     ```

   - En *Additional Fields*, desactiva *Append n8n Attribution* para un mensaje limpio.
3. Conecta **Webhook → Telegram**, guarda y **activa** el workflow (interruptor *Active*). Solo con el workflow activo funciona la *Production URL*.

### 3. Conectar con Vercel

1. En el nodo Webhook copia la **Production URL** (no la *Test URL*), por ejemplo `https://n8n.tudominio.cl/webhook/portfolio-contacto`.
2. En Vercel → **Settings → Environment Variables** agrega `N8N_CONTACT_WEBHOOK_URL` con esa URL y, si configuraste Header Auth, `N8N_WEBHOOK_SECRET` con la misma clave.
3. Haz **Redeploy** y envía un mensaje de prueba desde el sitio. En n8n → *Executions* verás cada llamada; si no llega nada, revisa los logs de la función `api/contact` en Vercel (registra el estado HTTP que devolvió n8n).

## Analítica de visitas (3 capas)

| Capa | Qué mide | Dónde se ve |
| --- | --- | --- |
| 1. Vercel Web Analytics (`@vercel/analytics`) | Vistas, visitantes, páginas, países, dispositivos (cifras de Vercel) | Vercel → tu proyecto → **Analytics** |
| 2. Telemetría propia (`api/visit.js` + Redis/KV) | Detalle por visita: dispositivo, SO y versión, navegador, pantalla, ciudad, origen, UTM, idioma, tema | `/login_admin` → botón **Métricas** |
| 3. Alerta n8n → Telegram | Un aviso por visitante nuevo, con todo el detalle | Tu chat de Telegram |

Tus propias visitas no cuentan en ninguna capa: mientras tengas sesión en el modo administrador, y para siempre en el navegador donde la iniciaste (marca `kd-no-track` en localStorage; bórrala para volver a contar ese navegador). Tampoco cuentan bots, crawlers, navegadores automatizados ni `npm start`.

### Paso 1: activar Vercel Web Analytics

Vercel → tu proyecto → **Analytics** → **Enable**. No requiere variables; el componente ya está montado en `src/App.js`. Opcional: agrega `REACT_APP_VERCEL_ANALYTICS_URL` con la URL de esa pestaña para que el botón del panel abra directo ahí (si no, abre tu dashboard de Vercel).

### Paso 2: conectar Redis/KV (Vercel Storage)

1. Vercel → tu proyecto → **Storage** → **Create Database** → **Upstash for Redis** (KV) → conéctala al proyecto en todos los entornos.
2. Vercel agrega solas `KV_REST_API_URL` y `KV_REST_API_TOKEN` (también se aceptan `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
3. **Redeploy**. Sin KV la función sigue funcionando con memoria temporal y el panel lo advierte en amarillo.

Qué se guarda (sin IPs):

- `visits`: vistas totales (continúa el contador antiguo) y `pf:uniques`: visitantes únicos acumulados.
- `pf:day:AAAA-MM-DD`: vistas, únicos y contactos por día (hora de Chile; se conservan 40 días, el panel muestra 14).
- `pf:r:*`: rankings de dispositivo, SO, navegador, ciudad, país, origen e idioma. Cuentan **visitantes únicos por día**, no recargas.
- `pf:recent`: las últimas 25 visitas con sus metadatos.
- Un visitante se identifica con un hash SHA-256 de IP + navegador + fecha (con sal `VISIT_HASH_SALT`, opcional), que expira a las 24 h. Así se distingue **Nueva visita** de **Regreso hoy** sin guardar la IP.
- La conversión a contacto suma cada mensaje enviado con éxito desde el formulario.

`GET /api/visit?mode=stats` exige `Authorization: Bearer <token>` con el mismo token de GitHub que usas para publicar: el servidor confirma con GitHub que puede escribir en el repositorio. Si aún no lo pegaste en la sesión, el panel te lo pide.

### Paso 3: enlaces con `?ref=` (para saber de dónde llega cada visita)

El origen se determina en este orden: `?ref=` → `utm_source` → dominio de referencia → navegador interno de una app → acceso directo. Usa estos enlaces según dónde los publiques:

| Dónde lo pones | Enlace | Aparece como |
| --- | --- | --- |
| Currículum PDF | `https://fcruz.vercel.app/?ref=cv` | Currículum PDF (CV) |
| Perfil de LinkedIn (sitio web / destacado) | `https://fcruz.vercel.app/?ref=linkedin` | Perfil LinkedIn |
| Mensajes de WhatsApp | `https://fcruz.vercel.app/?ref=whatsapp` | WhatsApp |
| Telegram | `https://fcruz.vercel.app/?ref=telegram` | Telegram |
| Código QR (tarjeta, presentación) | `https://fcruz.vercel.app/?ref=qr` | Código QR |
| Perfil de GitHub / README | `https://fcruz.vercel.app/?ref=github` | GitHub |
| Firma de correo | `https://fcruz.vercel.app/?ref=email` | Correo electrónico |
| Sitio de Krondata | `https://fcruz.vercel.app/?ref=krondata` | Sitio Krondata |
| Postulación en un portal | `https://fcruz.vercel.app/?ref=computrabajo` (o `laborum`, `getonbrd`, `indeed`…) | Portal de empleo (computrabajo) |
| Directo a una sección | `https://fcruz.vercel.app/?ref=cv#proyectos` | Currículum PDF (CV) · entrada `/#proyectos` |

Cualquier otro código también sirve: `?ref=feria2026` aparece como `Enlace ?ref=feria2026`.

Sin parámetros, el origen sale del sitio anterior: `Gmail`, `Outlook`, `Google Search`, `Bing`, `X / Twitter`, `LinkedIn`, `GitHub`, `ChatGPT`, portales de empleo o `desde dominio.cl` para cualquier otro sitio. Si el enlace se abre dentro de una app sin enviar el sitio anterior (muy común en el celular), se detecta su navegador interno: `WhatsApp (App móvil)`, `Telegram (App móvil)`, `LinkedIn (App móvil)`, `Instagram (App móvil)`, `Facebook (App móvil)` o `Gmail (App móvil)`. Sin nada de lo anterior: `Acceso directo (URL / Marcador)`.

Ten en cuenta que la mayoría de los navegadores solo envía el **dominio** del sitio anterior, no la página exacta.

### Paso 4: alertas de visitas en Telegram

Con `N8N_VISIT_WEBHOOK_URL` configurada, `api/visit.js` avisa **una vez cada 60 minutos por visitante** (recargas y navegación no repiten la alerta), con un límite de 2,5 s y la cabecera `X-Webhook-Secret` si existe `N8N_WEBHOOK_SECRET`:

```json
{
  "source": "portfolio-fcruz-visit",
  "visitorType": "Nueva visita",
  "sourceLabel": "Currículum PDF (CV)",
  "referrer": "CV",
  "referrerDetail": "ref=cv",
  "referrerUrl": "",
  "landingPath": "/#proyectos",
  "deviceSummary": "Teléfono Móvil · iOS 18.1 · Safari",
  "location": "🇨🇱 Santiago, RM, Chile",
  "city": "Santiago",
  "region": "RM",
  "country": "Chile",
  "asn": "",
  "deviceType": "Teléfono Móvil",
  "os": "iOS 18.1",
  "browser": "Safari Mobile 18.1",
  "model": "",
  "screen": "390x844",
  "viewport": "390x664",
  "dpr": 3,
  "timezone": "America/Santiago",
  "utm": { "source": "", "medium": "", "campaign": "" },
  "navLang": "es-CL",
  "lang": "es",
  "theme": "dark",
  "timestamp": "2026-12-15T15:55:00-03:00",
  "timestampText": "15 de diciembre de 2026, 3:55 p. m.",
  "todayUnique": 9,
  "todayViews": 14,
  "totalUnique": 142,
  "totalViews": 318
}
```

| Campo | Qué es |
| --- | --- |
| `sourceLabel` | Origen listo para mostrar (ver Paso 3). |
| `referrer` | Categoría corta para agrupar: `CV`, `LinkedIn`, `WhatsApp`, `Telegram`, `QR`, `GitHub`, `Correo`, `Google`, `Buscadores`, `Redes sociales`, `IA`, `Portales de empleo`, `Krondata`, `Campaña`, `Sitio externo` o `Directo`. |
| `referrerDetail` | Contexto: `ref=cv`, `utm: linkedin / social / perfil`, el dominio de origen o `Navegador interno de la app (sin referrer)`. |
| `referrerUrl` | URL del sitio anterior tal como la envió el navegador (vacía si no hay). |
| `landingPath` | Ruta y ancla de entrada: `/`, `/#proyectos`, `/#contacto`… |
| `deviceSummary` | Dispositivo · sistema · navegador en una línea. |
| `todayUnique` / `todayViews` | Únicos y vistas del día en Chile, incluida esta visita. |
| `totalUnique` / `totalViews` | Acumulados históricos. |

`visitorType` es `Nueva visita` o `Regreso hoy`. `asn` solo se llena si Vercel envía esa cabecera.

Workflow en n8n (igual al de contacto, con otro *Path*, por ejemplo `portfolio-visitas`):

1. **Webhook** `POST`, *Respond: Immediately*, *Header Auth* `X-Webhook-Secret` (si usas secreto).
2. **Telegram → Send Message**, *Text* en modo expresión:

   ```
   👀 {{ $json.body.visitorType }} en el portafolio
   🔗 {{ $json.body.sourceLabel }}{{ $json.body.referrerUrl ? ' · ' + $json.body.referrerUrl : '' }}
   🧭 Entró por {{ $json.body.landingPath }}
   📍 {{ $json.body.location }}
   📱 {{ $json.body.deviceSummary }}
   🖥️ {{ $json.body.screen }} @{{ $json.body.dpr }}x · {{ $json.body.timezone }}
   🌐 {{ $json.body.lang.toUpperCase() }} · tema {{ $json.body.theme }} · navegador {{ $json.body.navLang }}
   🕒 {{ $json.body.timestampText }}
   📊 Hoy: {{ $json.body.todayUnique }} únicos / {{ $json.body.todayViews }} vistas · Total: {{ $json.body.totalUnique }} / {{ $json.body.totalViews }}
   ```

3. Activa el workflow, copia la **Production URL** y agrégala en Vercel como `N8N_VISIT_WEBHOOK_URL` (el secreto `N8N_WEBHOOK_SECRET` es el mismo del contacto). **Redeploy**.

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Sí, para datos persistentes | Las crea Vercel Storage al conectar Redis/KV |
| `N8N_VISIT_WEBHOOK_URL` | No | Alertas de visitas a n8n/Telegram |
| `N8N_WEBHOOK_SECRET` | No | Cabecera `X-Webhook-Secret` (compartida con el contacto) |
| `VISIT_HASH_SALT` | No | Sal del hash anónimo de visitante (cualquier texto largo) |
| `REACT_APP_VERCEL_ANALYTICS_URL` | No | Enlace del botón "Vercel Analytics" del panel |
