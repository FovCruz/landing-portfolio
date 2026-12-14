import { createContext, useContext } from 'react';
import { defaultContent } from '../data/portfolioData';

/**
 * Contenido del sitio + resolución de archivos de /public.
 * - Sitio público: el valor por defecto del contexto (src/data/content.js), sin coste extra.
 * - Modo administrador: src/admin/AdminProvider inyecta el borrador y las subidas pendientes.
 */
const PUBLIC = process.env.PUBLIC_URL || '';

export const resolveAsset = (path) => {
  if (!path) return '';
  if (/^(https?:|data:|blob:|mailto:)/.test(path)) return path;
  return `${PUBLIC}/${String(path).replace(/^\/+/, '')}`;
};

const ContentContext = createContext({ content: defaultContent, asset: resolveAsset });
export const ContentProvider = ContentContext.Provider;
export const useContent = () => useContext(ContentContext).content;
export const useAsset = () => useContext(ContentContext).asset;

/** API del editor (null fuera del modo administrador). */
const EditorContext = createContext(null);
export const EditorProvider = EditorContext.Provider;
export const useEditor = () => useContext(EditorContext);
/** true solo con sesión de admin, modo edición activo y sin "Previsualizar". */
export const useEditing = () => {
  const editor = useEditor();
  return Boolean(editor && editor.editing);
};
