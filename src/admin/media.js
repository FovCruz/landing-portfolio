/** Selección y preparación de archivos subidos desde el modo administrador. */

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_PDF_BYTES = 15 * 1024 * 1024;

/** Abre el selector de archivos (debe llamarse dentro de un gesto del usuario). */
export const pickFile = (accept) =>
  new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';
    input.addEventListener('change', () => {
      resolve(input.files?.[0] || null);
      input.remove();
    });
    document.body.appendChild(input);
    input.click();
  });

export const slugify = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'archivo';

export const stamp = () => new Date().toISOString().replace(/\D/g, '').slice(0, 14);

/**
 * Redimensiona y convierte a WebP (fotos y capturas). SVG/GIF se dejan intactos.
 * Si el navegador no puede convertir, devuelve el archivo original.
 */
export const optimizeImage = async (file, maxSize = 1600, quality = 0.86) => {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || !window.createImageBitmap) return { blob: file, ext: extOf(file) };
  try {
    const bitmap = await window.createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return { blob: file, ext: extOf(file) };
    return { blob, ext: 'webp' };
  } catch {
    return { blob: file, ext: extOf(file) };
  }
};

export const extOf = (file) => {
  const fromName = /\.([a-z0-9]+)$/i.exec(file.name || '')?.[1]?.toLowerCase();
  if (fromName) return fromName === 'jpeg' ? 'jpg' : fromName;
  return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'application/pdf': 'pdf' }[file.type] || 'bin';
};
