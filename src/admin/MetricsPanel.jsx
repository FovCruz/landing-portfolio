import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LuBarChart3, LuExternalLink, LuLoader2, LuRefreshCw } from 'react-icons/lu';
import Modal from '../components/ui/Modal';

/**
 * Panel "Métricas" del modo administrador: lee GET /api/visit?mode=stats con el token de GitHub.
 * Colores del gráfico validados (contraste, daltonismo y separación) para cada tema:
 *   oscuro → vistas #c98f3c · únicos #966220   |   claro → vistas #c68a36 · únicos #8a5a14
 */
export const STATS_ENDPOINT = '/api/visit?mode=stats';
const VERCEL_ANALYTICS_URL = process.env.REACT_APP_VERCEL_ANALYTICS_URL || 'https://vercel.com/dashboard';

const SERIES = {
  views: { label: 'Vistas', fill: 'fill-[#c68a36] dark:fill-[#c98f3c]', swatch: 'bg-[#c68a36] dark:bg-[#c98f3c]' },
  uniques: { label: 'Únicos', fill: 'fill-[#8a5a14] dark:fill-[#966220]', swatch: 'bg-[#8a5a14] dark:bg-[#966220]' },
};

const nf = new Intl.NumberFormat('es-CL');
const fmt = (n) => nf.format(Number(n) || 0);
const pct = (v) => `${(Math.round((Number(v) || 0) * 1000) / 10).toLocaleString('es-CL')} %`;
const dayLabel = (date, opts) => new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', ...opts }).format(new Date(`${date}T12:00:00Z`));
const shortTime = (iso = '') => {
  const m = String(iso).match(/^\d{4}-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${m[2]}/${m[1]} ${m[3]}:${m[4]}` : '—';
};
/** Máximo "redondo" del eje con 4 divisiones (14 → 20, 37 → 40, 230 → 250). */
const niceMax = (v) => {
  if (v <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(v / 4));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow * 4 >= v) * pow;
  return step * 4;
};

/** Ancho real del contenedor: el SVG se dibuja a escala 1:1 y los textos no se encogen en móvil. */
const useWidth = (fallback) => {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width) || fallback));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);
  return [ref, width];
};

/* ------------------------------------------------------------------ */
const Kpi = ({ label, value, hint }) => (
  <div className="card flex h-full flex-col justify-between gap-2 p-4">
    <span className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted">{label}</span>
    <span className="font-display text-3xl font-extralight leading-none text-accent">{value}</span>
    <span className="min-h-[1rem] font-mono text-[0.62rem] text-muted">{hint}</span>
  </div>
);

/** Barra con el extremo superior redondeado (4 px) y la base recta sobre el eje. */
const barPath = (x, y, w, h) => {
  if (h <= 0) return '';
  const r = Math.min(4, w / 2, h);
  const b = y + h;
  return `M${x},${b}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${b}Z`;
};

const DailyChart = ({ series }) => {
  const [active, setActive] = useState(series.length - 1);
  const [boxRef, boxW] = useWidth(720);
  const W = Math.max(280, boxW);
  const H = W < 480 ? 190 : 220;
  const pad = { l: 34, r: 8, t: 10, b: 26 };
  const max = niceMax(Math.max(1, ...series.map((d) => Math.max(d.views, d.uniques))));
  const plotH = H - pad.t - pad.b;
  const slot = (W - pad.l - pad.r) / series.length;
  const bw = Math.min(14, (slot - 10) / 2);
  const y = (v) => pad.t + plotH - (v / max) * plotH;
  const ticks = [0, max / 4, max / 2, (3 * max) / 4, max];
  const labelEvery = slot < 26 ? 3 : slot < 44 ? 2 : 1;
  const showLabel = (i) => i === series.length - 1 || (series.length - 1 - i) % labelEvery === 0;
  const current = series[active] || series[series.length - 1];

  return (
    <figure className="card p-4 sm:p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span className="text-sm font-light text-accent">Últimos 14 días</span>
        <span className="flex items-center gap-4 font-mono text-[0.65rem] text-muted">
          {Object.entries(SERIES).map(([key, s]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${s.swatch}`} aria-hidden="true" />
              {s.label}
            </span>
          ))}
        </span>
      </figcaption>
      <p className="mt-2 min-h-[1.25rem] font-mono text-[0.7rem] text-ink/85" aria-live="polite">
        {current && (
          <>
            {dayLabel(current.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {fmt(current.views)} vistas · {fmt(current.uniques)} únicos
            {current.contacts ? ` · ${fmt(current.contacts)} contactos` : ''}
          </>
        )}
      </p>
      <div ref={boxRef} className="mt-2 w-full">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block h-auto max-w-full" role="img" aria-label="Vistas y visitantes únicos por día, últimos 14 días">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-line/15" strokeWidth="1" />
            <text x={pad.l - 8} y={y(t) + 3.5} textAnchor="end" className="fill-muted font-mono text-[10px]">
              {fmt(t)}
            </text>
          </g>
        ))}
        {series.map((d, i) => {
          const x0 = pad.l + i * slot + (slot - (bw * 2 + 2)) / 2;
          const isActive = i === active;
          return (
            <g key={d.date}>
              <path d={barPath(x0, y(d.views), bw, y(0) - y(d.views))} className={SERIES.views.fill} />
              <path d={barPath(x0 + bw + 2, y(d.uniques), bw, y(0) - y(d.uniques))} className={SERIES.uniques.fill} />
              {showLabel(i) && (
                <text
                  x={pad.l + i * slot + slot / 2}
                  y={H - 8}
                  textAnchor="middle"
                  className={`font-mono text-[10px] ${isActive ? 'fill-accent' : 'fill-muted'}`}
                >
                  {dayLabel(d.date, { day: '2-digit', month: '2-digit' })}
                </text>
              )}
              {/* Zona de interacción: toda la columna del día (más grande que las barras). */}
              <rect
                x={pad.l + i * slot}
                y={pad.t}
                width={slot}
                height={plotH}
                className={`cursor-pointer outline-none ${isActive ? 'fill-accent/[0.06]' : 'fill-transparent'}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                tabIndex={0}
                aria-label={`${d.date}: ${d.views} vistas, ${d.uniques} únicos`}
              />
            </g>
          );
        })}
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} className="stroke-line/40" strokeWidth="1" />
      </svg>
      </div>
      <details className="mt-3 font-mono text-[0.65rem] text-muted">
        <summary className="cursor-pointer hover:text-accent">Ver como tabla</summary>
        <div className="scroll-thin mt-2 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-ink/70">
                <th className="py-1 pr-4 font-normal">Día</th>
                <th className="py-1 pr-4 text-right font-normal">Vistas</th>
                <th className="py-1 pr-4 text-right font-normal">Únicos</th>
                <th className="py-1 text-right font-normal">Contactos</th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((d) => (
                <tr key={d.date} className="border-t border-line/10">
                  <td className="py-1 pr-4">{d.date}</td>
                  <td className="py-1 pr-4 text-right">{fmt(d.views)}</td>
                  <td className="py-1 pr-4 text-right">{fmt(d.uniques)}</td>
                  <td className="py-1 text-right">{fmt(d.contacts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};

const BreakdownList = ({ rows }) => {
  const total = rows.reduce((a, r) => a + r.count, 0);
  if (!rows.length) return <p className="py-3 font-mono text-[0.68rem] text-muted">Sin datos todavía.</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => {
        const share = total ? r.count / total : 0;
        return (
          <li key={r.label}>
            <div className="flex items-baseline justify-between gap-3 text-[0.8rem] font-light">
              <span className="truncate text-ink/90" title={r.label}>
                {r.label}
              </span>
              <span className="shrink-0 font-mono text-[0.68rem] text-muted">
                {fmt(r.count)} · {pct(share)}
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-line/10">
              <div className="h-full rounded-full bg-accent/80" style={{ width: `${Math.max(2, share * 100)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
};

const Breakdown = ({ title, children }) => (
  <section className="card p-4 sm:p-5">
    <h3 className="mb-3.5 text-sm font-light text-accent">{title}</h3>
    {children}
  </section>
);

const RecentLog = ({ rows }) => (
  <section className="card overflow-hidden">
    <h3 className="px-4 pt-4 text-sm font-light text-accent sm:px-5">Últimas {rows.length} visitas</h3>
    <div className="scroll-thin mt-3 overflow-x-auto">
      <table className="w-full min-w-[60rem] text-left font-mono text-[0.66rem] font-light">
        <thead className="text-muted">
          <tr className="border-b border-line/15">
            {['Hora (Chile)', 'Tipo', 'Ubicación', 'Dispositivo', 'Sistema', 'Navegador', 'Pantalla', 'Origen', 'Idioma · tema'].map((h) => (
              <th key={h} className="whitespace-nowrap px-3 py-2 font-normal first:pl-4 sm:first:pl-5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-ink/85">
          {rows.length === 0 && (
            <tr>
              <td colSpan={9} className="px-5 py-4 text-muted">
                Aún no hay visitas registradas.
              </td>
            </tr>
          )}
          {rows.map((v, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <tr key={`${v.t}-${i}`} className="border-b border-line/10 last:border-0">
              <td className="whitespace-nowrap px-3 py-2 pl-4 sm:pl-5">{shortTime(v.t)}</td>
              <td className={`whitespace-nowrap px-3 py-2 ${v.visitorType === 'Nueva visita' ? 'text-accent' : 'text-muted'}`}>{v.visitorType}</td>
              <td className="whitespace-nowrap px-3 py-2" title={v.asn || undefined}>
                {v.location}
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                {v.deviceType}
                {v.model ? ` · ${v.model}` : ''}
              </td>
              <td className="whitespace-nowrap px-3 py-2">{v.os}</td>
              <td className="whitespace-nowrap px-3 py-2">{v.browser}</td>
              <td className="whitespace-nowrap px-3 py-2" title={v.viewport ? `Ventana ${v.viewport} · ${v.timezone || ''}` : undefined}>
                {v.screen || '—'}
                {v.dpr ? ` @${v.dpr}x` : ''}
              </td>
              <td
                className="max-w-[16rem] truncate px-3 py-2"
                title={[v.referrerDetail, v.referrerUrl, v.landingPath && `Entrada: ${v.landingPath}`].filter(Boolean).join('\n') || undefined}
              >
                {v.referrer}
                {v.landingPath && v.landingPath !== '/' ? <span className="text-muted"> → {v.landingPath}</span> : null}
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                {String(v.lang || '').toUpperCase()} · {v.theme === 'light' ? 'claro' : 'oscuro'}
                {v.navLang ? ` (${v.navLang})` : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
const MetricsPanel = ({ isOpen, onClose, requestToken, onUnauthorized }) => {
  const [state, setState] = useState({ status: 'idle', data: null, error: '' });

  const load = useCallback(async () => {
    const token = await requestToken();
    if (!token) {
      setState((s) => ({ ...s, status: s.data ? 'ready' : 'error', error: 'Se necesita el token de GitHub para ver las métricas.' }));
      return;
    }
    setState((s) => ({ ...s, status: 'loading', error: '' }));
    try {
      const res = await fetch(STATS_ENDPOINT, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
      if (res.status === 401) {
        onUnauthorized();
        throw new Error('El token no es válido o no tiene permiso de escritura sobre el repositorio.');
      }
      if (!res.ok) throw new Error(`El servidor respondió ${res.status}. En local, /api solo existe con \`vercel dev\`.`);
      const data = await res.json();
      setState({ status: 'ready', data, error: '' });
    } catch (err) {
      setState((s) => ({ ...s, status: 'error', error: err.message }));
    }
  }, [requestToken, onUnauthorized]);

  useEffect(() => {
    if (isOpen) load();
  }, [isOpen, load]);

  const { data, status, error } = state;
  const r = data?.rankings || {};
  const kpis = useMemo(() => {
    if (!data) return [];
    return [
      { label: 'Visitantes únicos', value: fmt(data.totals.uniques), hint: '1 por persona y día' },
      { label: 'Vistas totales', value: fmt(data.totals.views), hint: 'histórico de cargas' },
      { label: 'Hoy', value: fmt(data.today.uniques), hint: `${fmt(data.today.views)} vistas` },
      { label: 'Últimos 7 días', value: fmt(data.last7.uniques), hint: `${fmt(data.last7.views)} vistas` },
      { label: 'Conversión a contacto', value: pct(data.totals.conversion), hint: `${fmt(data.totals.contacts)} mensajes` },
    ];
  }, [data]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="metrics-title"
      size="max-w-6xl"
      title={
        <h2 id="metrics-title" className="flex min-w-0 items-center gap-2 text-base font-light text-accent sm:text-lg">
          <LuBarChart3 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="truncate">Métricas<span className="hidden sm:inline"> del portafolio</span></span>
        </h2>
      }
      headerActions={
        <div className="flex items-center gap-2">
          <button type="button" className="btn-ghost !px-3 !py-2 text-xs" onClick={load} disabled={status === 'loading'}>
            {status === 'loading' ? <LuLoader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LuRefreshCw className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden sm:inline">Actualizar</span>
          </button>
          <a href={VERCEL_ANALYTICS_URL} target="_blank" rel="noopener noreferrer" className="btn-secondary !px-3 !py-2 text-xs">
            <LuExternalLink className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Vercel Analytics</span>
          </a>
        </div>
      }
    >
      <div className="space-y-5 p-4 sm:p-6">
        {error && (
          <p className="rounded-xl border border-red-400/40 px-4 py-3 text-sm font-light text-red-400" role="alert">
            {error}
          </p>
        )}
        {!data && status === 'loading' && <p className="py-16 text-center font-mono text-xs text-muted">Cargando métricas…</p>}

        {data && (
          <>
            {data.backend === 'memory' && (
              <p className="rounded-xl border border-gold/40 px-4 py-3 font-mono text-[0.7rem] text-gold">
                KV no está conectado: estas cifras vienen de la memoria de una sola instancia y se pierden al reiniciarse. Conecta
                Redis/KV en Vercel → Storage (ver ADMIN_GUIDE.md).
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {kpis.map((k, i) => (
                <div key={k.label} className={i === kpis.length - 1 ? 'col-span-2 sm:col-span-1' : undefined}>
                  <Kpi {...k} />
                </div>
              ))}
            </div>

            <DailyChart series={data.series} />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Breakdown title="Dispositivos">
                <BreakdownList rows={r.device || []} />
              </Breakdown>
              <Breakdown title="Sistemas operativos">
                <BreakdownList rows={r.os || []} />
              </Breakdown>
              <Breakdown title="Navegadores">
                <BreakdownList rows={r.browser || []} />
              </Breakdown>
              <Breakdown title="Origen del tráfico">
                <BreakdownList rows={r.referrer || []} />
              </Breakdown>
              <Breakdown title="Ciudades">
                <BreakdownList rows={r.location || []} />
              </Breakdown>
              <Breakdown title="Países e idioma del sitio">
                <BreakdownList rows={r.country || []} />
                <div className="my-4 h-px bg-line/15" />
                <BreakdownList rows={r.lang || []} />
              </Breakdown>
            </div>

            <RecentLog rows={data.recent || []} />

            <p className="text-center font-mono text-[0.62rem] text-muted">
              Los desgloses cuentan visitantes únicos por día (no recargas). Tus sesiones de administrador y los bots no se cuentan.
              Actualizado: {shortTime(data.generatedAt)}
            </p>
          </>
        )}
      </div>
    </Modal>
  );
};

export default MetricsPanel;
