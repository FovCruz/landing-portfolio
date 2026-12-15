import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import App from '../App';
import AdminBar from './AdminBar';
import EntityEditor from './EntityEditor';
import MetricsPanel from './MetricsPanel';
import { KINDS } from './schemas';
import { commitFiles, verifyToken, BRANCH, REPO } from './github';
import { clearFiles, deleteFile, listFiles, putFile } from './fileStore';
import { MAX_IMAGE_BYTES, MAX_PDF_BYTES, optimizeImage, pickFile, slugify, stamp, extOf } from './media';
import { CONTENT_FILE, hashString, serializeContent } from './serialize';
import { endSession, getToken, setToken } from './session';
import { ContentProvider, EditorProvider, resolveAsset } from '../context/ContentContext';
import { defaultContent } from '../data/portfolioData';
import { applyLabelOverrides, baseLabel } from '../i18n';
import { getIn, setIn } from '../utils/path';
import { markAdminDevice } from '../utils/analytics';

/**
 * Modo administrador: el mismo sitio + borrador editable.
 * - Borrador del contenido en localStorage (sobrevive a recargas), archivos pendientes en IndexedDB.
 * - "Guardar y Publicar" crea un commit en GitHub con src/data/content.js + archivos nuevos en public/.
 */
const DRAFT_KEY = 'kd-admin-draft';
const DEFAULT_JSON = JSON.stringify(defaultContent);
const DEFAULT_HASH = hashString(DEFAULT_JSON);

const readDraft = () => {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
    if (!draft?.content) return null;
    // El sitio ya incluye exactamente este contenido (p. ej. tras el redeploy): el borrador sobra.
    if (JSON.stringify(draft.content) === DEFAULT_JSON) {
      localStorage.removeItem(DRAFT_KEY);
      return null;
    }
    return draft;
  } catch {
    return null;
  }
};

const swalTheme = () =>
  document.documentElement.classList.contains('light')
    ? { background: '#fffdf9', color: '#261f1a', confirmButtonColor: '#805226', cancelButtonColor: '#9ca3af' }
    : { background: '#10141d', color: '#ece6e0', confirmButtonColor: '#c9a27e', cancelButtonColor: '#4b5563' };

const confirmBox = async (title, text, confirmButtonText = 'Confirmar') => {
  const res = await Swal.fire({ title, text, icon: 'warning', showCancelButton: true, confirmButtonText, cancelButtonText: 'Cancelar', ...swalTheme() });
  return res.isConfirmed;
};
const notify = (title, text, icon = 'success') => Swal.fire({ title, html: text, icon, ...swalTheme() });

const uniqueId = (base, taken) => {
  const root = slugify(base) || 'item';
  let id = root;
  let n = 2;
  while (taken.has(id)) {
    id = `${root}-${n}`;
    n += 1;
  }
  return id;
};

const AdminApp = ({ onLogout }) => {
  const initialDraft = useRef(readDraft());
  const [content, setContent] = useState(() => initialDraft.current?.content || defaultContent);
  const [stale] = useState(() => Boolean(initialDraft.current && initialDraft.current.base !== DEFAULT_HASH));
  const [urls, setUrls] = useState({}); // ruta en /public → blob: URL (vista previa)
  const [pending, setPending] = useState([]); // rutas aún no publicadas
  const [preview, setPreview] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState('');
  const [lastCommit, setLastCommit] = useState(initialDraft.current?.published || null);
  const [metricsOpen, setMetricsOpen] = useState(false);
  const labelsRef = useRef(defaultContent.i18n);

  /* Este navegador es del administrador: deja de contar en Vercel Analytics y en /api/visit. */
  useEffect(() => {
    markAdminDevice();
  }, []);

  /* Marca el documento para estilos de edición. */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.admin = preview ? 'preview' : 'edit';
    document.title = `✎ ${document.title.replace(/^✎ /, '')}`;
    return () => {
      delete root.dataset.admin;
    };
  }, [preview]);

  /* Archivos pendientes guardados en IndexedDB. */
  useEffect(() => {
    let alive = true;
    listFiles().then((records) => {
      if (!alive || !records.length) return;
      setUrls((u) => ({ ...u, ...Object.fromEntries(records.map((r) => [r.path, URL.createObjectURL(r.blob)])) }));
      setPending(records.map((r) => r.path));
    });
    return () => {
      alive = false;
    };
  }, []);

  /* Persistencia del borrador + textos de interfaz sobrescritos. */
  useEffect(() => {
    const json = JSON.stringify(content);
    try {
      if (json === DEFAULT_JSON && !lastCommit) localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, JSON.stringify({ base: DEFAULT_HASH, content, at: Date.now(), published: lastCommit }));
    } catch {
      /* cuota excedida: el borrador sigue en memoria */
    }
    applyLabelOverrides(content.i18n, labelsRef.current);
    labelsRef.current = content.i18n;
  }, [content, lastCommit]);

  /* Aviso al cerrar con cambios sin publicar. */
  const dirty = JSON.stringify(content) !== DEFAULT_JSON || pending.length > 0;
  const unpublished = dirty && !(lastCommit && lastCommit.json === JSON.stringify(content) && pending.length === 0);
  useEffect(() => {
    if (!unpublished) return undefined;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [unpublished]);

  const asset = useCallback((path) => urls[path] || resolveAsset(path), [urls]);
  const update = useCallback((fn) => setContent((c) => fn(c)), []);

  /** Guarda un archivo como pendiente y devuelve su ruta relativa a /public. */
  const stage = useCallback(async (path, blob) => {
    await putFile(path, blob).catch(() => undefined);
    setUrls((u) => {
      if (u[path]) URL.revokeObjectURL(u[path]);
      return { ...u, [path]: URL.createObjectURL(blob) };
    });
    setPending((p) => (p.includes(path) ? p : [...p, path]));
    return path;
  }, []);

  const stageImage = useCallback(
    async ({ dir, maxSize = 1600, name }) => {
      const file = await pickFile('image/png,image/jpeg,image/webp,image/svg+xml');
      if (!file) return null;
      if (file.size > MAX_IMAGE_BYTES) throw new Error('La imagen supera 8 MB.');
      const { blob, ext } = await optimizeImage(file, maxSize);
      return stage(`${dir}/${slugify(name || file.name.replace(/\.[^.]+$/, ''))}-${stamp()}.${ext}`, blob);
    },
    [stage]
  );

  /* ------------------------------ API del editor ------------------------------ */
  const api = useMemo(() => {
    const listOf = (kind, ctx) => KINDS[kind].list(ctx);

    return {
      editing: !preview,
      preview,
      set: (path, value) => update((c) => setIn(c, path, value)),
      setLabel: (lang, key, value) =>
        update((c) => {
          const labels = { es: { ...(c.i18n?.es || {}) }, en: { ...(c.i18n?.en || {}) } };
          // Vacío o igual al texto original → se elimina el override.
          if (!value || value === baseLabel(lang, key)) delete labels[lang][key];
          else labels[lang][key] = value;
          return { ...c, i18n: labels };
        }),

      edit: (kind, index, ctx) => {
        const schema = KINDS[kind];
        const raw = schema.single ? getIn(content, schema.single) : getIn(content, listOf(kind, ctx))[index];
        setDialog({ kind, ctx, index, isNew: false, initial: schema.toForm ? schema.toForm(raw) : raw });
      },
      add: (kind, ctx) => {
        const schema = KINDS[kind];
        setDialog({ kind, ctx, index: -1, isNew: true, initial: schema.blank(content, ctx) });
      },
      remove: async (kind, index, ctx) => {
        const schema = KINDS[kind];
        const list = getIn(content, listOf(kind, ctx));
        const item = list[index];
        const name = typeof item === 'string' ? item : item?.title?.es || item?.role?.es || item?.label?.es || item?.es || '';
        if (!(await confirmBox(`Eliminar ${schema.title.toLowerCase()}`, name ? `«${name}» se quitará del borrador.` : '', 'Eliminar'))) return;
        update((c) => setIn(c, listOf(kind, ctx), getIn(c, listOf(kind, ctx)).filter((_, i) => i !== index)));
      },
      move: (kind, index, delta, ctx) =>
        update((c) => {
          const list = [...getIn(c, listOf(kind, ctx))];
          const to = index + delta;
          if (to < 0 || to >= list.length) return c;
          [list[index], list[to]] = [list[to], list[index]];
          return setIn(c, listOf(kind, ctx), list);
        }),

      upload: async (target, opts = {}) => {
        try {
          if (target === 'photo') {
            const path = await stageImage({ dir: 'brand', maxSize: 1000, name: 'profile' });
            if (path) update((c) => setIn(c, ['profile', 'photo'], path));
          } else if (target === 'cv') {
            const file = await pickFile('application/pdf');
            if (!file) return;
            if (file.type !== 'application/pdf' && extOf(file) !== 'pdf') throw new Error('Selecciona un archivo PDF.');
            if (file.size > MAX_PDF_BYTES) throw new Error('El PDF supera 15 MB.');
            // Se reemplaza el mismo archivo: los enlaces existentes al CV siguen funcionando.
            await stage(content.cvFiles[opts.lang || 'es'], file);
            notify('PDF listo', `Se publicará en <code>public/${content.cvFiles[opts.lang || 'es']}</code> al guardar.`);
          }
        } catch (err) {
          notify('No se pudo cargar el archivo', err.message, 'error');
        }
      },
    };
  }, [preview, update, content, stage, stageImage]);

  const saveDialog = (value) => {
    const { kind, ctx, index, isNew } = dialog;
    const schema = KINDS[kind];
    let out = schema.fromForm ? schema.fromForm(value) : value;
    update((c) => {
      if (schema.single) return setIn(c, schema.single, { ...getIn(c, schema.single), ...out });
      const path = schema.list(ctx);
      const list = [...getIn(c, path)];
      if (isNew) {
        const keyField = schema.keyField || 'id';
        if (typeof out === 'object' && schema.idFrom) {
          const taken = new Set(list.map((x) => x?.[keyField]));
          out = { ...out, [keyField]: uniqueId(schema.idFrom(out), taken) };
        }
        if (schema.insert === 'start') list.unshift(out);
        else list.push(out);
      } else {
        list[index] = out;
      }
      return setIn(c, path, list);
    });
    setDialog(null);
  };

  /* ------------------------------ Barra superior ------------------------------ */
  const askToken = async () => {
    const res = await Swal.fire({
      title: 'Token de GitHub',
      html: `Pega un <b>fine-grained token</b> con permiso <code>Contents: Read and write</code> sobre <code>${REPO}</code>.<br><small>Se guarda solo en esta pestaña (sessionStorage).</small>`,
      input: 'password',
      inputAttributes: { autocomplete: 'off', 'aria-label': 'Token de GitHub' },
      showCancelButton: true,
      confirmButtonText: 'Verificar',
      cancelButtonText: 'Cancelar',
      showLoaderOnConfirm: true,
      preConfirm: async (value) => {
        const token = (value || '').trim();
        if (!token) {
          Swal.showValidationMessage('Ingresa el token.');
          return false;
        }
        try {
          await verifyToken(token);
          return token;
        } catch (err) {
          Swal.showValidationMessage(`GitHub rechazó el token: ${err.message}`);
          return false;
        }
      },
      ...swalTheme(),
    });
    if (!res.isConfirmed) return '';
    setToken(res.value);
    return res.value;
  };

  const publish = async () => {
    if (!unpublished) {
      notify('Sin cambios', 'El sitio publicado ya coincide con el borrador.', 'info');
      return;
    }
    const token = getToken() || (await askToken());
    if (!token) return;
    const files = pending.length;
    const ok = await confirmBox(
      'Publicar en vivo',
      `Se creará un commit en ${REPO} (${BRANCH}) con el contenido${files ? ` y ${files} archivo(s) nuevo(s)` : ''}. Vercel redepliega en ~45 s.`,
      'Publicar'
    );
    if (!ok) return;
    setBusy('Publicando…');
    try {
      const records = await listFiles();
      const blobs = records.filter((r) => pending.includes(r.path));
      const message = `content: actualización desde el modo administrador${blobs.length ? ` (+${blobs.length} archivo${blobs.length > 1 ? 's' : ''})` : ''}`;
      const result = await commitFiles(
        token,
        [{ path: CONTENT_FILE, text: serializeContent(content) }, ...blobs.map((r) => ({ path: `public/${r.path}`, blob: r.blob }))],
        message
      );
      await clearFiles();
      setPending([]);
      setLastCommit({ sha: result.sha, url: result.url, at: Date.now(), json: JSON.stringify(content) });
      notify(
        'Publicado',
        `Commit <a href="${result.url}" target="_blank" rel="noopener noreferrer"><code>${result.sha.slice(0, 7)}</code></a> creado.<br>Vercel publicará los cambios en ~45 s.`
      );
    } catch (err) {
      if (err.status === 401 || err.status === 403) setToken('');
      const hint =
        err.status === 401 || err.status === 403
          ? 'El token no es válido o no tiene permiso de escritura. Vuelve a intentarlo con otro token.'
          : err.status === 422 || err.status === 409
            ? 'La rama cambió mientras editabas (otro commit). Recarga la página para partir del contenido más reciente; tu borrador se conserva.'
            : '';
      notify('No se pudo publicar', `${err.message}${hint ? `<br><br>${hint}` : ''}`, 'error');
    } finally {
      setBusy('');
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), content }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `portafolio-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const importJson = async () => {
    const file = await pickFile('application/json,.json');
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const next = parsed.content || parsed;
      const required = ['profile', 'contact', 'channels', 'projects', 'experience', 'skillAreas', 'education'];
      const missing = required.filter((k) => !next[k]);
      if (missing.length) throw new Error(`Faltan secciones: ${missing.join(', ')}`);
      if (!(await confirmBox('Importar respaldo', 'El borrador actual se reemplazará por el respaldo.', 'Importar'))) return;
      setContent({ ...defaultContent, ...next, i18n: next.i18n || { es: {}, en: {} } });
    } catch (err) {
      notify('Respaldo no válido', err.message, 'error');
    }
  };

  const discard = async () => {
    if (!(await confirmBox('Descartar borrador', 'Se perderán los cambios no publicados y los archivos subidos.', 'Descartar'))) return;
    await Promise.all(pending.map((p) => deleteFile(p)));
    Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
    setUrls({});
    setPending([]);
    setLastCommit(null);
    setContent(defaultContent);
  };

  const logout = async () => {
    if (unpublished && !(await confirmBox('Cerrar sesión', 'Hay cambios sin publicar. El borrador quedará guardado en este navegador.', 'Cerrar sesión'))) return;
    endSession();
    delete document.documentElement.dataset.admin;
    onLogout();
  };

  const requestMetricsToken = useCallback(async () => getToken() || askToken(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const clearToken = useCallback(() => setToken(''), []);

  const schema = dialog && KINDS[dialog.kind];

  return (
    <ContentProvider value={{ content, asset }}>
      <EditorProvider value={api}>
        <AdminBar
          preview={preview}
          onTogglePreview={() => setPreview((p) => !p)}
          onPublish={publish}
          onMetrics={() => setMetricsOpen(true)}
          onExport={exportJson}
          onImport={importJson}
          onDiscard={discard}
          onLogout={logout}
          unpublished={unpublished}
          pendingFiles={pending.length}
          stale={stale}
          busy={busy}
          lastCommit={lastCommit}
        />
        <App />
        <MetricsPanel isOpen={metricsOpen} onClose={() => setMetricsOpen(false)} requestToken={requestMetricsToken} onUnauthorized={clearToken} />
        {dialog && (
          <EntityEditor
            kind={dialog.kind}
            schema={schema}
            fields={schema.fields(content)}
            initial={dialog.initial}
            isNew={dialog.isNew}
            onSave={saveDialog}
            onClose={() => setDialog(null)}
            stageImage={stageImage}
            asset={asset}
          />
        )}
      </EditorProvider>
    </ContentProvider>
  );
};

export default AdminApp;
