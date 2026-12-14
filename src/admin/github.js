/**
 * Publicación vía GitHub REST API (Git Data API): todos los archivos en UN solo commit atómico
 * sobre la rama configurada. Vercel detecta el push y redepliega (~45 s).
 *
 * Token: fine-grained PAT con "Contents: Read and write" solo sobre el repositorio.
 */
export const REPO = process.env.REACT_APP_ADMIN_REPO || 'FovCruz/landing-portfolio';
export const BRANCH = process.env.REACT_APP_ADMIN_BRANCH || 'main';
const API = 'https://api.github.com';

const gh = async (token, path, { method = 'GET', body } = {}) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let message = res.statusText;
    try {
      message = (await res.json()).message || message;
    } catch {
      /* sin cuerpo JSON */
    }
    const error = new Error(`${res.status} ${message}`);
    error.status = res.status;
    throw error;
  }
  return res.status === 204 ? null : res.json();
};

/** Comprueba que el token funciona y puede escribir en el repo. */
export const verifyToken = async (token) => {
  const repo = await gh(token, `/repos/${REPO}`);
  if (repo.permissions && repo.permissions.push === false) {
    throw new Error('el token no tiene permiso de escritura sobre el repositorio');
  }
  return repo;
};

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/**
 * files: [{ path: 'src/data/content.js', text: '...' } | { path: 'public/x.webp', blob: Blob }]
 * Devuelve { sha, url } del commit creado.
 */
export const commitFiles = async (token, files, message) => {
  const ref = await gh(token, `/repos/${REPO}/git/ref/heads/${BRANCH}`);
  const parentSha = ref.object.sha;
  const parent = await gh(token, `/repos/${REPO}/git/commits/${parentSha}`);

  const tree = [];
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const blob = await gh(token, `/repos/${REPO}/git/blobs`, {
      method: 'POST',
      body: file.blob ? { content: await blobToBase64(file.blob), encoding: 'base64' } : { content: file.text, encoding: 'utf-8' },
    });
    tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
  }

  const newTree = await gh(token, `/repos/${REPO}/git/trees`, { method: 'POST', body: { base_tree: parent.tree.sha, tree } });
  const commit = await gh(token, `/repos/${REPO}/git/commits`, {
    method: 'POST',
    body: { message, tree: newTree.sha, parents: [parentSha] },
  });
  // Sin force: si alguien empujó otro commit entretanto, GitHub rechaza (422) y no se pisa nada.
  await gh(token, `/repos/${REPO}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: commit.sha, force: false } });
  return { sha: commit.sha, url: commit.html_url || `https://github.com/${REPO}/commit/${commit.sha}` };
};
