import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { LuArrowDown, LuArrowUp, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useContent, useEditor } from '../../context/ContentContext';
import { pick } from '../../data/portfolioData';
import { getIn } from '../../utils/path';

/**
 * Primitivas de edición inline. Fuera del modo edición renderizan el contenido tal cual
 * (mismo markup que el sitio público), así que no afectan a los visitantes.
 */

const useLang = () => {
  const { i18n } = useTranslation();
  return i18n.resolvedLanguage === 'en' ? 'en' : 'es';
};

/** Campo contentEditable no controlado: guarda al perder el foco. */
const InlineField = ({ as: Tag = 'span', value, onCommit, multiline, className = '', label }) => {
  const ref = useRef(null);
  const commit = () => {
    const next = (ref.current?.innerText ?? '').replace(/\u00a0/g, ' ').trim();
    if (next !== value) onCommit(next);
  };
  return (
    <Tag
      key={value}
      ref={ref}
      className={`editable ${className}`}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      role="textbox"
      aria-multiline={multiline || undefined}
      aria-label={label}
      title={label}
      onBlur={commit}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, multiline ? text : text.replace(/\s*\n\s*/g, ' '));
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.currentTarget.innerText = value;
          e.currentTarget.blur();
        } else if (e.key === 'Enter' && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    >
      {value}
    </Tag>
  );
};

/** Texto del contenido (content.js) en la ruta indicada; bilingüe o plano. */
export const Editable = ({ path, as: Tag = 'span', className = '', multiline = false, ...rest }) => {
  const content = useContent();
  const editor = useEditor();
  const lang = useLang();
  const raw = getIn(content, path);
  const text = pick(raw, lang);

  if (!editor?.editing) {
    return (
      <Tag className={className} {...rest}>
        {text}
      </Tag>
    );
  }
  const isBilingual = raw && typeof raw === 'object';
  return (
    <InlineField
      as={Tag}
      value={String(text)}
      multiline={multiline}
      className={className}
      label={`${Array.isArray(path) ? path.join('.') : path}${isBilingual ? ` (${lang.toUpperCase()})` : ''}`}
      onCommit={(v) => editor.set(path, isBilingual ? { ...raw, [lang]: v } : v)}
    />
  );
};

/** Etiqueta de i18n (títulos de sección, subtítulos…): se guarda como override en content.i18n. */
export const EditableT = ({ k, as: Tag = 'span', className = '', multiline = false, ...rest }) => {
  const { t } = useTranslation();
  const editor = useEditor();
  const lang = useLang();
  const text = t(k);
  if (!editor?.editing) {
    return (
      <Tag className={className} {...rest}>
        {text}
      </Tag>
    );
  }
  return (
    <InlineField
      as={Tag}
      value={text}
      multiline={multiline}
      className={className}
      label={`${k} (${lang.toUpperCase()})`}
      onCommit={(v) => editor.setLabel(lang, k, v)}
    />
  );
};

/** Muestra los hijos solo en modo edición. */
export const AdminOnly = ({ children }) => {
  const editor = useEditor();
  return editor?.editing ? children : null;
};

const ctrl =
  'inline-flex items-center gap-1.5 rounded-full border border-accent/60 bg-canvas/90 px-2.5 py-1 font-mono text-[0.66rem] font-light text-accent backdrop-blur transition-colors hover:bg-accent hover:text-on-accent';

/** Botones Editar / Eliminar / Subir / Bajar para un ítem de una colección. */
export const EditActions = ({ kind, index, ctx, className = '', canMove = false, size, compact = false }) => {
  const editor = useEditor();
  const { t } = useTranslation();
  if (!editor?.editing) return null;
  const stop = (fn) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };
  return (
    <span className={`z-20 flex flex-wrap items-center gap-1.5 ${className}`} data-admin-ui>
      {canMove && (
        <>
          <button type="button" className={ctrl} onClick={stop(() => editor.move(kind, index, -1, ctx))} aria-label={t('admin.moveUp')} title={t('admin.moveUp')}>
            <LuArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <button type="button" className={ctrl} onClick={stop(() => editor.move(kind, index, 1, ctx))} aria-label={t('admin.moveDown')} title={t('admin.moveDown')}>
            <LuArrowDown className="h-3 w-3" aria-hidden="true" />
          </button>
        </>
      )}
      {size !== 'delete-only' && (
        <button
          type="button"
          className={ctrl}
          onClick={stop(() => editor.edit(kind, index, ctx))}
          aria-label={compact ? t('admin.edit') : undefined}
          title={compact ? t('admin.edit') : undefined}
        >
          <LuPencil className="h-3 w-3" aria-hidden="true" />
          {!compact && t('admin.edit')}
        </button>
      )}
      <button
        type="button"
        className={ctrl}
        onClick={stop(() => editor.remove(kind, index, ctx))}
        aria-label={compact ? t('admin.delete') : undefined}
        title={compact ? t('admin.delete') : undefined}
      >
        <LuTrash2 className="h-3 w-3" aria-hidden="true" />
        {!compact && t('admin.delete')}
      </button>
    </span>
  );
};

/** Botón "+ Agregar …" (solo en modo edición). */
export const AddButton = ({ kind, ctx, label, className = '' }) => {
  const editor = useEditor();
  if (!editor?.editing) return null;
  return (
    <button
      type="button"
      data-admin-ui
      onClick={() => editor.add(kind, ctx)}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-dashed border-accent/70 px-5 py-2.5 font-mono text-[0.72rem] font-light tracking-wide text-accent transition-colors hover:bg-accent hover:text-on-accent ${className}`}
    >
      <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  );
};

/** Botón genérico de administración (p. ej. "Cambiar foto", "Reemplazar PDF"). */
export const AdminButton = ({ onClick, icon: IconCmp, children, className = '' }) => {
  const editor = useEditor();
  if (!editor?.editing) return null;
  return (
    <button type="button" data-admin-ui onClick={onClick} className={`${ctrl} !px-3 !py-1.5 ${className}`}>
      {IconCmp && <IconCmp className="h-3.5 w-3.5" aria-hidden="true" />}
      {children}
    </button>
  );
};
