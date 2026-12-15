import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuBarChart3, LuEye, LuEyeOff, LuFileJson, LuLoader2, LuLogOut, LuMoreHorizontal, LuRotateCcw, LuUpload, LuUploadCloud } from 'react-icons/lu';

/**
 * Barra superior discreta del modo administrador (fija, fuera del stage 3D).
 * El navbar del sitio se desplaza hacia abajo con `html[data-admin]` (ver globales.css).
 */
const btn =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[0.68rem] font-light tracking-wide transition-colors disabled:opacity-50';
const ghost = `${btn} border-line/20 text-ink/80 hover:border-accent/60 hover:text-accent`;

const AdminBar = ({ preview, onTogglePreview, onPublish, onMetrics, onExport, onImport, onDiscard, onLogout, unpublished, pendingFiles, stale, busy, lastCommit }) => {
  const { i18n } = useTranslation();
  const [more, setMore] = useState(false);
  const lang = i18n.resolvedLanguage === 'en' ? 'EN' : 'ES';
  const act = (fn) => () => {
    setMore(false);
    fn();
  };

  const secondary = (
    <>
      <button type="button" className={ghost} onClick={act(onExport)}>
        <LuFileJson className="h-3.5 w-3.5" aria-hidden="true" />
        Exportar respaldo JSON
      </button>
      <button type="button" className={ghost} onClick={act(onImport)}>
        <LuUpload className="h-3.5 w-3.5" aria-hidden="true" />
        Importar JSON
      </button>
      <button type="button" className={ghost} onClick={act(onDiscard)} disabled={!unpublished}>
        <LuRotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        Descartar borrador
      </button>
      <button type="button" className={ghost} onClick={act(onLogout)}>
        <LuLogOut className="h-3.5 w-3.5" aria-hidden="true" />
        Cerrar sesión
      </button>
    </>
  );

  return (
    <div className="admin-bar fixed inset-x-0 top-0 z-[95] border-b border-accent/30 bg-canvas/90 backdrop-blur-md" role="region" aria-label="Barra de administración">
      <div className="mx-auto flex h-11 max-w-[100rem] items-center gap-3 px-3 sm:px-5">
        <span className="flex min-w-0 items-center gap-2 font-mono text-[0.68rem] font-light tracking-wide text-accent">
          <span className={`h-2 w-2 shrink-0 rounded-full ${preview ? 'bg-muted' : 'animate-pulse bg-accent'}`} aria-hidden="true" />
          <span className="truncate">{preview ? 'Previsualización' : 'Modo Edición Activo'}</span>
        </span>
        <span className="hidden truncate font-mono text-[0.62rem] font-light text-muted lg:inline">
          {preview ? 'Así lo verá el público' : `Textos en ${lang} · cambia el idioma con la bandera`}
        </span>
        {unpublished ? (
          <span className="hidden shrink-0 rounded-full border border-gold/50 px-2 py-0.5 font-mono text-[0.6rem] text-gold md:inline">
            Cambios sin publicar{pendingFiles ? ` · ${pendingFiles} archivo(s)` : ''}
          </span>
        ) : (
          lastCommit && (
            <a
              href={lastCommit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden shrink-0 rounded-full border border-line/25 px-2 py-0.5 font-mono text-[0.6rem] text-muted hover:text-accent md:inline"
            >
              Publicado · {lastCommit.sha.slice(0, 7)}
            </a>
          )
        )}
        {stale && unpublished && (
          <span
            className="hidden shrink-0 rounded-full border border-red-400/60 px-2 py-0.5 font-mono text-[0.6rem] text-red-400 xl:inline"
            title="El sitio publicado cambió desde que empezaste este borrador. Al publicar, el borrador lo reemplaza."
          >
            Borrador de una versión anterior
          </span>
        )}

        <div className="ml-auto flex items-center gap-2">
          <button type="button" className={ghost} onClick={onMetrics} aria-label="Métricas">
            <LuBarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Métricas</span>
          </button>
          <button type="button" className={ghost} onClick={onTogglePreview} aria-pressed={preview}>
            {preview ? <LuEyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <LuEye className="h-3.5 w-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">{preview ? 'Volver a editar' : 'Previsualizar Cambios'}</span>
          </button>
          <button
            type="button"
            className={`${btn} border-accent bg-accent text-on-accent hover:bg-transparent hover:text-accent`}
            onClick={onPublish}
            disabled={Boolean(busy)}
          >
            {busy ? <LuLoader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <LuUploadCloud className="h-3.5 w-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">{busy || 'Guardar y Publicar en Vivo'}</span>
            <span className="sm:hidden">{busy ? '…' : 'Publicar'}</span>
          </button>
          <div className="hidden items-center gap-2 2xl:flex">{secondary}</div>
          <div className="relative 2xl:hidden">
            <button type="button" className={ghost} onClick={() => setMore((m) => !m)} aria-expanded={more} aria-label="Más acciones">
              <LuMoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {more && (
              <div className="glass absolute right-0 top-full mt-2 flex w-60 !bg-canvas flex-col items-stretch gap-2 rounded-2xl p-2">
                {secondary}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminBar;
