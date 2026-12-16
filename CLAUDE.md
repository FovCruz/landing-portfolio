# Reglas del repositorio

## Commits y pull requests
- Nunca incluir líneas `Co-Authored-By`, `Signed-off-by` de IA ni menciones a Claude o asistentes en los mensajes de commit o PRs.
- Los commits se hacen únicamente con la identidad configurada en `git config user.name` / `git config user.email`.

## Proyecto
- Create React App (react-scripts 5), no Vite. Validar con `npm test` y `CI=true npm run build` (0 errores, 0 warnings).
- Contenido editable en `src/data/content.js` (lo publica también el modo administrador `/login_admin` vía GitHub API): hacer `git fetch` antes de subir cambios.
- Nunca versionar `.env` ni secretos; las variables viven en Vercel.
