import { useEffect } from 'react';

/**
 * Bordes que se iluminan por proximidad del mouse, sin re-renders de React (rAF + variables CSS).
 *
 * Cada elemento con borde visible en pantalla (`.spot`, botones `.btn*`, `.icon-btn`, `.glow-edge`) recibe
 * --mx / --my = posición del cursor relativa a su caja. El CSS pinta un degradado radial #fdc
 * enmascarado al contorno de 1px, así que solo se ilumina el borde: no hay halo ni luz en el cursor
 * y ningún elemento se desplaza, escala ni rota.
 *
 * Solo se activa con puntero fino (mouse/trackpad) y sin `prefers-reduced-motion`.
 */
export const GLOW_SELECTOR = '.spot, .btn, .btn-primary, .btn-secondary, .btn-ghost, .icon-btn, .glow-edge';
const FAR = '-100rem';
const RANGE = 280; // px alrededor de la caja dentro de los cuales el borde empieza a iluminarse

const useAuthorInteractions = () => {
  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!finePointer || !reduced) return undefined;

    const root = document.documentElement;
    const visible = new Set();
    let x = -9999;
    let y = -9999;
    let frame = 0;
    let enabled = false;

    const reset = (el) => {
      el.style.setProperty('--mx', FAR);
      el.style.setProperty('--my', FAR);
    };

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else {
            visible.delete(entry.target);
            reset(entry.target);
          }
        }),
      { rootMargin: '120px' }
    );

    const observed = new WeakSet();
    const scan = () => {
      document.querySelectorAll(GLOW_SELECTOR).forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el);
          io.observe(el);
        }
      });
    };
    let scanTimer = 0;
    const mo = new MutationObserver(() => {
      clearTimeout(scanTimer);
      scanTimer = setTimeout(scan, 120);
    });

    const tick = () => {
      frame = 0;
      visible.forEach((el) => {
        if (!el.isConnected) {
          visible.delete(el);
          return;
        }
        const r = el.getBoundingClientRect();
        const near = x > r.left - RANGE && x < r.right + RANGE && y > r.top - RANGE && y < r.bottom + RANGE;
        if (near) {
          el.style.setProperty('--mx', `${(x - r.left).toFixed(0)}px`);
          el.style.setProperty('--my', `${(y - r.top).toFixed(0)}px`);
        } else reset(el);
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      x = e.clientX;
      y = e.clientY;
      schedule();
    };

    const onLeave = () => {
      x = -9999;
      y = -9999;
      schedule();
    };

    const enable = () => {
      if (enabled) return;
      enabled = true;
      root.dataset.pointer = 'fine';
      scan();
      mo.observe(document.body, { childList: true, subtree: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', schedule, { passive: true });
      document.addEventListener('pointerleave', onLeave);
    };

    const disable = () => {
      if (!enabled) return;
      enabled = false;
      delete root.dataset.pointer;
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('pointerleave', onLeave);
    };

    const sync = () => (finePointer.matches && !reduced.matches ? enable() : disable());
    sync();
    finePointer.addEventListener?.('change', sync);
    reduced.addEventListener?.('change', sync);

    return () => {
      disable();
      io.disconnect();
      clearTimeout(scanTimer);
      if (frame) cancelAnimationFrame(frame);
      finePointer.removeEventListener?.('change', sync);
      reduced.removeEventListener?.('change', sync);
    };
  }, []);
};

export default useAuthorInteractions;
