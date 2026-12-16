import React, { useState } from 'react';

/** Límites del encuadre manual (también los usan los sliders del editor). */
export const FRAMING_LIMITS = {
  scale: { min: 0.8, max: 1.8, step: 0.05, default: 1 },
  offset: { min: -30, max: 30, step: 1, default: 0 },
};

const num = (v, fallback, min, max) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/**
 * Encuadre de la insignia. Compatible hacia atrás: sin campos → zoom 1, desplazamiento 0.
 * Los valores fuera de rango (p. ej. editados a mano) se acotan a los límites del slider.
 */
export const framingOf = (ed = {}) => ({
  scale: num(ed.imageScale, 1, FRAMING_LIMITS.scale.min, FRAMING_LIMITS.scale.max),
  offsetX: num(ed.imageOffsetX, 0, FRAMING_LIMITS.offset.min, FRAMING_LIMITS.offset.max),
  offsetY: num(ed.imageOffsetY, 0, FRAMING_LIMITS.offset.min, FRAMING_LIMITS.offset.max),
});

/**
 * Logo institucional dentro del disco.
 * - Insignias redondas/cuadradas (p. ej. Acreditta): llenan todo el círculo (object-cover).
 * - Logotipos anchos (wordmarks): se escalan al mayor rectángulo inscrito en el círculo,
 *   así quedan lo más grandes posible sin recortarse.
 * Sobre eso se aplica el encuadre manual: translate(X%, Y%) scale(Z).
 */
const BadgeImage = ({ src, alt, framing }) => {
  const [ratio, setRatio] = useState(null);
  const square = ratio !== null && ratio > 0.8 && ratio < 1.25;
  // Rectángulo inscrito en un círculo de diámetro 1: ancho = r / sqrt(1 + r²) (r = ancho/alto).
  const r = ratio && ratio >= 1 ? ratio : 1 / (ratio || 1);
  const inscribed = Math.round((r / Math.sqrt(1 + r * r)) * 96);
  const size = square ? {} : ratio >= 1 ? { width: `${inscribed}%` } : { height: `${inscribed}%` };
  const { scale, offsetX, offsetY } = framing;
  const moved = scale !== 1 || offsetX !== 0 || offsetY !== 0;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      draggable={false}
      onLoad={(e) => setRatio(e.currentTarget.naturalWidth / (e.currentTarget.naturalHeight || 1))}
      style={{ ...size, transform: moved ? `translate(${offsetX}%, ${offsetY}%) scale(${scale})` : undefined }}
      className={`${square ? 'h-full w-full object-cover' : 'h-auto max-h-full w-auto max-w-full object-contain'} select-none`}
    />
  );
};

/**
 * Disco de la insignia: fondo marfil limpio, recorte circular real (clip-path, que también
 * recorta en Safari dentro del contexto 3D del Z-Axis, donde overflow + border-radius puede fallar)
 * y anillo fino en el color de acento.
 */
const CertBadge = ({ src, alt, framing, className = 'h-32 w-32 sm:h-40 sm:w-40' }) => (
  <div
    className={`relative mx-auto shrink-0 rounded-full ring-1 ring-accent/40 ring-offset-4 ring-offset-canvas ${className}`}
  >
    <div className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-[#f8f3ec] [clip-path:circle(50%_at_50%_50%)] [isolation:isolate]">
      {src ? <BadgeImage key={src} src={src} alt={alt} framing={framing || framingOf()} /> : null}
    </div>
  </div>
);

export default CertBadge;
