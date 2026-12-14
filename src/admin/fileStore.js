/**
 * Archivos pendientes de publicar (imágenes, PDF) en IndexedDB: sobreviven a recargas
 * y no caben en localStorage. Clave = ruta relativa a /public (p. ej. 'projects/x.webp').
 */
const DB_NAME = 'kd-admin';
const STORE = 'files';

const openDb = () =>
  new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'path' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const run = async (mode, fn) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = fn(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request ? request.result : undefined);
    };
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
};

export const putFile = (path, blob) => run('readwrite', (s) => s.put({ path, blob, at: Date.now() }));
export const listFiles = () => run('readonly', (s) => s.getAll()).catch(() => []);
export const deleteFile = (path) => run('readwrite', (s) => s.delete(path)).catch(() => undefined);
export const clearFiles = () => run('readwrite', (s) => s.clear()).catch(() => undefined);
