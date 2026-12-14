/** Utilidades inmutables para leer/escribir rutas tipo 'profile.intro.0' o ['projects', 3, 'title']. */
export const toPath = (path) => (Array.isArray(path) ? path : String(path).split('.').filter(Boolean));

export const getIn = (obj, path) => toPath(path).reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

export const setIn = (obj, path, value) => {
  const [key, ...rest] = toPath(path);
  if (key === undefined) return value;
  const base = obj ?? (/^\d+$/.test(String(key)) ? [] : {});
  const next = rest.length ? setIn(base[key], rest, value) : value;
  if (Array.isArray(base)) {
    const copy = base.slice();
    copy[Number(key)] = next;
    return copy;
  }
  return { ...base, [key]: next };
};
