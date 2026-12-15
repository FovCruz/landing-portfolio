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
| `N8N_CONTACT_WEBHOOK_URL` | No | Webhook de n8n que recibe `{ name, email, message, lang, source, sentAt }` en JSON (por ejemplo, para avisar por Telegram). |

- Antispam: campo *honeypot* oculto, validación de formato de correo y límites de largo en el servidor.
- Si falta `RESEND_API_KEY`, la función responde error y el sitio muestra el mensaje de "no se pudo enviar".
- En local, `npm start` no ejecuta las funciones de `api/`; usa `vercel dev` para probar el formulario.
