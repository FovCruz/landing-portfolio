/** Serializa el contenido al mismo formato que src/data/content.js (objeto literal JSON + export default). */
const HEADER = `/**
 * Contenido editable del portafolio (bilingüe es/en).
 * Lo edita el modo administrador (/login_admin), que publica este archivo vía GitHub API,
 * o se puede editar a mano. Debe seguir siendo un objeto literal serializable (sin funciones).
 */
`;

export const CONTENT_FILE = 'src/data/content.js';

export const serializeContent = (content) => `${HEADER}const content = ${JSON.stringify(content, null, 2)};\n\nexport default content;\n`;

/** Hash corto (djb2) para detectar si el contenido publicado cambió desde que se empezó un borrador. */
export const hashString = (text) => {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
