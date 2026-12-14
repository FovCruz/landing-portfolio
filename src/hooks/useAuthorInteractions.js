import { useEffect } from 'react';

/**
 * Micro-interacciones reactivas al mouse, sin re-renders de React (todo por rAF + variables CSS):
 *
 * - Aura:       `.cursor-aura` sigue al cursor con inercia (--aura-x / --aura-y).
 * - Spotlight:  cada `.spot` visible recibe --mx / --my (cursor relativo a su caja); el CSS dibuja
 *               un borde que se ilumina en #fdc al pasar cerca (no solo encima).
 *
 * Ningún elemento se desplaza, escala ni rota con el mouse: solo cambian color / brillo de bordes.
 *
 * Solo se activa con puntero fino (mouse/trackpad) y sin `prefers-reduced-motion`.
 */
const FAR = '-100rem';
const SPOT_RANGE = 320; // px alrededor de la caja dentro de los cuales se calcula el brillo

const useAuthorInteractions = () => {
  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!finePointer || !reduced) return undefined;

    const root = document.documentElement;
    const aura = document.querySelector('.cursor-aura');
    const visible = new Set(); // .spot en pantalla
    let x = -9999;
    let y = -9999;
    let ax = x;
    let ay = y;
    let frame = 0;
    let enabled = false;

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else {
            visible.delete(entry.target);
            entry.target.style.setProperty('--mx', FAR);
            entry.target.style.setProperty('--my', FAR);
          }
        }),
      { rootMargin: '120px' }
    );

    const observed = new WeakSet();
    const scan = () => {
      document.querySelectorAll('.spot').forEach((el) => {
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
      // Aura con inercia
      ax += (x - ax) * 0.18;
      ay += (y - ay) * 0.18;
      if (aura) {
        aura.style.setProperty('--aura-x', `${ax.toFixed(1)}px`);
        aura.style.setProperty('--aura-y', `${ay.toFixed(1)}px`);
      }

      visible.forEach((el) => {
        const r = el.getBoundingClientRect();
        const near =
          x > r.left - SPOT_RANGE && x < r.right + SPOT_RANGE && y > r.top - SPOT_RANGE && y < r.bottom + SPOT_RANGE;
        el.style.setProperty('--mx', near ? `${(x - r.left).toFixed(0)}px` : FAR);
        el.style.setProperty('--my', near ? `${(y - r.top).toFixed(0)}px` : FAR);
      });

      if (Math.abs(x - ax) > 0.5 || Math.abs(y - ay) > 0.5) frame = requestAnimationFrame(tick);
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
