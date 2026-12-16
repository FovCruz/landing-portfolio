import React, { useMemo, useState } from 'react';
import { LuImagePlus, LuRotateCcw, LuSave, LuTrash2 } from 'react-icons/lu';
import Modal from '../components/ui/Modal';
import Icon from '../components/ui/Icon';
import TechLogo from '../components/ui/TechLogo';
import CertBadge, { FRAMING_LIMITS, framingOf } from '../components/ui/CertBadge';
import { getIn, setIn } from '../utils/path';

/**
 * Formulario genérico (alta / edición) para las entidades de src/admin/schemas.js.
 * Los campos de lista (i18nList, tags, metrics) se editan como texto y se convierten al guardar.
 */

const LIST_TYPES = ['i18nList', 'tags', 'metrics'];
const inputCls =
  'w-full rounded-lg border border-line/20 bg-accent/[0.02] px-3 py-2 text-sm font-light text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-accent/70';
const labelCls = 'mb-1.5 block font-mono text-[0.62rem] font-light uppercase tracking-[0.18em] text-champagne';

const asI18n = (v) => (v && typeof v === 'object' ? { es: v.es || '', en: v.en || '' } : { es: v || '', en: v || '' });
const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/** Valor del modelo → texto editable. */
const toText = (type, v) => {
  if (type === 'tags') return (v || []).map((s) => (typeof s === 'object' ? s.es : s)).join(', ');
  if (type === 'metrics') return (v || []).map((m) => [m.value, asI18n(m.label).es, asI18n(m.label).en].join(' | ')).join('\n');
  const list = (v || []).map(asI18n);
  return { es: list.map((x) => x.es).join('\n'), en: list.map((x) => x.en).join('\n') };
};

/** Texto editable → valor del modelo (conserva objetos bilingües de stack existentes). */
const fromText = (type, text, previous) => {
  if (type === 'tags') {
    const known = new Map((previous || []).filter((s) => typeof s === 'object').map((s) => [s.es, s]));
    return String(text || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => known.get(s) || s);
  }
  if (type === 'metrics') {
    return lines(text).map((line) => {
      const [value = '', es = '', en = ''] = line.split('|').map((p) => p.trim());
      return { value, label: { es, en: en || es } };
    });
  }
  const es = lines(text.es);
  const en = lines(text.en);
  return Array.from({ length: Math.max(es.length, en.length) }, (_, i) => ({ es: es[i] || en[i], en: en[i] || es[i] }));
};

const isEmpty = (v) => {
  if (v == null) return true;
  if (typeof v === 'string') return !v.trim();
  if (typeof v === 'object' && ('es' in v || 'en' in v)) return !String(v.es || '').trim() && !String(v.en || '').trim();
  return false;
};

const Label = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className={labelCls}>
    {children}
  </label>
);

const EntityEditor = ({ kind, schema, fields, initial, isNew, onSave, onClose, stageImage, asset }) => {
  const [value, setValue] = useState(initial);
  const [texts, setTexts] = useState(() =>
    Object.fromEntries(fields.filter((f) => LIST_TYPES.includes(f.type)).map((f) => [f.key, toText(f.type, getIn(initial, f.key))]))
  );
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState('');
  const set = (key, v) => setValue((cur) => setIn(cur, key, v));
  const title = `${isNew ? 'Agregar' : 'Editar'} ${schema.title.toLowerCase()}`;
  const formId = useMemo(() => `entity-${kind}-${Math.random().toString(36).slice(2, 7)}`, [kind]);

  const submit = (e) => {
    e.preventDefault();
    let out = value;
    fields.forEach((f) => {
      if (LIST_TYPES.includes(f.type)) out = setIn(out, f.key, fromText(f.type, texts[f.key], getIn(initial, f.key)));
      if (f.type === 'i18n') {
        const v = asI18n(getIn(out, f.key));
        const trimmed = { es: v.es.trim(), en: v.en.trim() };
        if (!trimmed.en) trimmed.en = trimmed.es;
        if (!trimmed.es) trimmed.es = trimmed.en;
        out = setIn(out, f.key, f.plainIfSame && trimmed.es === trimmed.en ? trimmed.es : trimmed);
      }
      if (f.type === 'url' || f.type === 'text') {
        const v = String(getIn(out, f.key) ?? '').trim();
        out = setIn(out, f.key, f.type === 'url' && (v === 'https://' || v === 'http://') ? '' : v);
      }
    });
    if (fields.some((f) => f.type === 'framing')) {
      const fr = framingOf(out);
      out = { ...out, imageScale: Math.round(fr.scale * 100) / 100, imageOffsetX: Math.round(fr.offsetX), imageOffsetY: Math.round(fr.offsetY) };
    }
    const missing = (schema.required || []).filter((k) => isEmpty(getIn(out, k)));
    if (missing.length) {
      const names = missing.map((k) => fields.find((f) => f.key === k)?.label || k);
      setError(`Completa: ${names.join(', ')}.`);
      return;
    }
    const badUrl = fields.find((f) => f.type === 'url' && getIn(out, f.key) && !/^(https?:\/\/|mailto:|tel:)/i.test(getIn(out, f.key)));
    if (badUrl) {
      setError(`"${badUrl.label}" debe empezar con https://, mailto: o tel:`);
      return;
    }
    onSave(out);
  };

  const renderField = (f) => {
    const id = `${formId}-${f.key.replace(/\./g, '-')}`;
    const v = getIn(value, f.key);
    switch (f.type) {
      case 'i18n': {
        const cur = asI18n(v);
        const Tag = f.multiline ? 'textarea' : 'input';
        return (
          <fieldset>
            <legend className={labelCls}>{f.label}</legend>
            <div className={`grid gap-2 ${f.half ? '' : 'sm:grid-cols-2'}`}>
              {['es', 'en'].map((l) => (
                <div key={l} className="relative">
                  <span className="pointer-events-none absolute right-2 top-2 font-mono text-[0.58rem] text-muted/70">{l.toUpperCase()}</span>
                  <Tag
                    id={l === 'es' ? id : undefined}
                    aria-label={`${f.label} (${l.toUpperCase()})`}
                    className={`${inputCls} pr-9 ${f.multiline ? 'min-h-[6.5rem] resize-y' : ''}`}
                    value={cur[l]}
                    onChange={(e) => set(f.key, { ...cur, [l]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        );
      }
      case 'i18nList':
        return (
          <fieldset>
            <legend className={labelCls}>{f.label}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {['es', 'en'].map((l) => (
                <div key={l} className="relative">
                  <span className="pointer-events-none absolute right-2 top-2 font-mono text-[0.58rem] text-muted/70">{l.toUpperCase()}</span>
                  <textarea
                    aria-label={`${f.label} (${l.toUpperCase()})`}
                    className={`${inputCls} min-h-[8rem] resize-y pr-9`}
                    value={texts[f.key][l]}
                    onChange={(e) => setTexts((t) => ({ ...t, [f.key]: { ...t[f.key], [l]: e.target.value } }))}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        );
      case 'tags':
      case 'metrics': {
        const Tag = f.type === 'metrics' ? 'textarea' : 'input';
        return (
          <div>
            <Label htmlFor={id}>{f.label}</Label>
            <Tag
              id={id}
              className={`${inputCls} ${f.type === 'metrics' ? 'min-h-[6rem] resize-y font-mono text-xs' : ''}`}
              value={texts[f.key]}
              placeholder={f.type === 'metrics' ? '93% | menos tiempo operativo | less operating time' : 'Docker, n8n, PostgreSQL'}
              onChange={(e) => setTexts((t) => ({ ...t, [f.key]: e.target.value }))}
            />
          </div>
        );
      }
      case 'bool':
        return (
          <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-line/15 px-3 py-2.5 text-sm font-light text-ink/90">
            <input id={id} type="checkbox" className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" checked={Boolean(v)} onChange={(e) => set(f.key, e.target.checked)} />
            {f.label}
          </label>
        );
      case 'select':
      case 'icon':
      case 'logo':
        return (
          <div>
            <Label htmlFor={id}>{f.label}</Label>
            <div className="flex items-center gap-3">
              {f.type === 'icon' && (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line/20 text-accent">
                  <Icon name={v} className="h-4 w-4" />
                </span>
              )}
              {f.type === 'logo' && v !== 'auto' && v !== 'none' && (
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line/20 text-accent">
                  <TechLogo slug={v} className="h-4 w-4" />
                </span>
              )}
              <select id={id} className={`${inputCls} bg-surface`} value={v ?? ''} onChange={(e) => set(f.key, e.target.value)}>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );
      case 'multi':
        return (
          <fieldset>
            <legend className={labelCls}>{f.label}</legend>
            <div className="flex flex-wrap gap-2">
              {f.options.map((o) => {
                const list = v || [];
                const on = list.includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set(f.key, on ? list.filter((x) => x !== o.value) : [...list, o.value])}
                    className={`rounded-full border px-3 py-1 text-xs font-light transition-colors ${
                      on ? 'border-accent bg-accent text-on-accent' : 'border-line/25 text-muted hover:border-accent/60 hover:text-accent'
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      case 'image':
        return (
          <div>
            <span className={labelCls}>{f.label}</span>
            <div className="flex flex-wrap items-center gap-4">
              <div className="grid h-20 w-32 shrink-0 place-items-center overflow-hidden rounded-lg border border-line/20 bg-[#f8f3ec]/5">
                {v ? <img src={asset(v)} alt="" className="h-full w-full object-contain" /> : <span className="text-xs text-muted">Sin imagen</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-secondary !px-3 !py-1.5 text-xs"
                  disabled={uploading === f.key}
                  onClick={async () => {
                    setUploading(f.key);
                    try {
                      const path = await stageImage({ dir: f.dir, maxSize: f.maxSize, name: getIn(value, 'id') || schema.idFrom?.(value) || f.key });
                      if (path) set(f.key, path);
                    } catch (err) {
                      setError(err.message);
                    } finally {
                      setUploading('');
                    }
                  }}
                >
                  <LuImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploading === f.key ? 'Procesando…' : v ? 'Cambiar imagen' : 'Subir imagen'}
                </button>
                {v && (
                  <button type="button" className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => set(f.key, '')}>
                    <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Quitar
                  </button>
                )}
              </div>
              {v && <code className="w-full truncate font-mono text-[0.65rem] text-muted">public/{v}</code>}
            </div>
          </div>
        );
      case 'framing': {
        // Zoom y desplazamiento de la insignia, con vista previa circular en tiempo real.
        const fr = framingOf(value);
        const { scale: S, offset: O } = FRAMING_LIMITS;
        const sliders = [
          { key: 'imageScale', label: 'Zoom', min: S.min, max: S.max, step: S.step, val: fr.scale, show: `${fr.scale.toFixed(2)}x` },
          { key: 'imageOffsetX', label: 'Desplazamiento horizontal', min: O.min, max: O.max, step: O.step, val: fr.offsetX, show: `${fr.offsetX > 0 ? '+' : ''}${fr.offsetX}%` },
          { key: 'imageOffsetY', label: 'Desplazamiento vertical', min: O.min, max: O.max, step: O.step, val: fr.offsetY, show: `${fr.offsetY > 0 ? '+' : ''}${fr.offsetY}%` },
        ];
        const img = getIn(value, f.imageKey || 'logo');
        return (
          <fieldset>
            <legend className={labelCls}>{f.label}</legend>
            <div className="grid items-center gap-6 rounded-xl border border-line/15 p-4 sm:grid-cols-[auto_1fr] sm:p-5">
              <div className="flex flex-col items-center gap-2">
                <CertBadge src={img ? asset(img) : ''} alt="" framing={fr} className="h-32 w-32" />
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted">
                  {img ? 'Vista previa' : 'Sube un logo para previsualizar'}
                </span>
              </div>
              <div className="space-y-4">
                {sliders.map((sl) => (
                  <div key={sl.key}>
                    <div className="mb-1 flex items-baseline justify-between gap-3">
                      <label htmlFor={`${id}-${sl.key}`} className="text-xs font-light text-ink">
                        {sl.label}
                      </label>
                      <output htmlFor={`${id}-${sl.key}`} className="font-mono text-xs text-accent">
                        {sl.show}
                      </output>
                    </div>
                    <input
                      id={`${id}-${sl.key}`}
                      type="range"
                      min={sl.min}
                      max={sl.max}
                      step={sl.step}
                      value={sl.val}
                      onChange={(e) => set(sl.key, Number(e.target.value))}
                      className="w-full accent-[rgb(var(--accent))]"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  className="btn-ghost !px-3 !py-1.5 text-xs"
                  onClick={() => setValue((cur) => ({ ...cur, imageScale: S.default, imageOffsetX: O.default, imageOffsetY: O.default }))}
                >
                  <LuRotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restablecer
                </button>
              </div>
            </div>
          </fieldset>
        );
      }
      default: {
        const Tag = f.type === 'textarea' ? 'textarea' : 'input';
        return (
          <div>
            <Label htmlFor={id}>{f.label}</Label>
            <Tag
              id={id}
              type={f.type === 'url' ? 'url' : 'text'}
              inputMode={f.type === 'url' ? 'url' : undefined}
              className={inputCls}
              value={v ?? ''}
              onChange={(e) => set(f.key, e.target.value)}
            />
          </div>
        );
      }
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      labelledBy={`${formId}-title`}
      size="max-w-3xl"
      title={
        <h2 id={`${formId}-title`} className="truncate text-base font-light text-accent">
          {title}
        </h2>
      }
    >
      <form id={formId} onSubmit={submit} className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7" noValidate>
        {schema.note && <p className="text-xs font-light leading-relaxed text-muted sm:col-span-2">{schema.note}</p>}
        {fields.map((f) => (
          <div key={f.key} className={f.half ? '' : 'sm:col-span-2'}>
            {renderField(f)}
          </div>
        ))}
        {error && (
          <p role="alert" className="text-sm font-light text-red-400 sm:col-span-2">
            {error}
          </p>
        )}
        <div className="sticky bottom-0 -mx-5 -mb-5 flex justify-end gap-3 border-t border-line/15 bg-surface/95 px-5 py-4 backdrop-blur sm:col-span-2 sm:-mx-7 sm:-mb-7 sm:px-7">
          <button type="button" className="btn-ghost !py-2 text-xs" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary !py-2 text-xs">
            <LuSave className="h-4 w-4" aria-hidden="true" />
            {isNew ? 'Agregar' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EntityEditor;
