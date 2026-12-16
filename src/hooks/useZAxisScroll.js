import { useEffect } from 'react';

/**
 * Motor de Z-Axis / 3D Zoom Scrolling.
 *
 * Cada `[data-z-section]` dentro del stage recibe, en cada frame de scroll (rAF), variables CSS
 * escritas directamente en el DOM (sin re-renders de React):
 *   --z-progress  -1 … 0 … 1   (-1 = lejos en profundidad, 0 = foco, 1 = pasada hacia el frente)
 *   --z-depth     translateZ en px
 *   --z-scale     escala
 *   --z-opacity   opacidad
 *   --z-enter     0 … 1 progreso de ensamblaje (lo usan los `[data-z-item]` para el stagger)
 *   --z-origin    transform-origin vertical (punto de la sección que está mirando el usuario)
 * y `data-z-state` = active | moving | idle. En "active" el CSS quita el transform para texto nítido.
 *
 * Las posiciones se miden con offsetTop/offsetHeight (layout sin transformar) y se cachean, para no
 * leer getBoundingClientRect de elementos transformados (evita bucles de realimentación y layout thrash).
 */

const PROFILES = {
  desktop: { depthIn: -180, scaleIn: 0.86, opacityIn: 0.15, depthOut: 60, scaleOut: 1.04, opacityOut: 0.3, perspective: 1400 },
  mobile: { depthIn: -60, scaleIn: 0.93, opacityIn: 0.3, depthOut: 20, scaleOut: 1.015, opacityOut: 0.45, perspective: 1000 },
};

const ENTER_SPAN = 0.7; // fracción del viewport que recorre la sección para "armarse"
const EXIT_SPAN = 0.45; // fracción final del viewport en la que se "repliega" hacia el frente
const MAX_STAGGER_INDEX = 5;

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const easeInQuad = (t) => t * t;

/** Posición absoluta en el documento ignorando transforms. */
export const documentTop = (el) => {
  let top = 0;
  let node = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return top;
};

// Se mide solo la fila fija del navbar (no el menú móvil desplegado, que se está cerrando al navegar).
// `bottom` incluye el desplazamiento del header cuando la barra de administración está visible.
const headerOffset = () =>
  (document.querySelector('[data-header-bar]') || document.querySelector('header.fixed'))?.getBoundingClientRect().bottom ?? 64;

/** Desplaza hasta el punto de foco (progress = 0) de una sección. */
export const scrollToSection = (id, { smooth = true } = {}) => {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = id === 'inicio' ? 0 : Math.max(0, documentTop(el) - headerOffset());
  window.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  return true;
};

/** Navega a una sección: scroll al foco, actualiza el hash y mueve el foco sin un salto extra. */
export const navigateToSection = (id, { smooth = true } = {}) => {
  if (!scrollToSection(id, { smooth })) return false;
  if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
  const target = document.getElementById(id);
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  return true;
};

const useZAxisScroll = (stageRef) => {
  /* ------------------------- Motor de profundidad ------------------------- */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 767px)');
    let sections = [];
    let frame = 0;
    let dirty = true;
    let active = false;

    const indexItems = () => {
      sections.forEach(({ el }) => {
        el.querySelectorAll('[data-z-item]').forEach((item, i) => {
          item.style.setProperty('--z-i', String(Math.min(i, MAX_STAGGER_INDEX)));
        });
      });
    };

    const collect = () => {
      sections = Array.from(stage.querySelectorAll('[data-z-section]')).map((el) => ({ el, top: 0, height: 0, last: null }));
      indexItems();
      dirty = true;
    };

    const measure = () => {
      sections.forEach((s) => {
        s.top = documentTop(s.el);
        s.height = s.el.offsetHeight;
      });
      dirty = false;
    };

    const reset = () => {
      sections.forEach((s) => {
        s.el.removeAttribute('data-z-state');
        ['--z-progress', '--z-depth', '--z-scale', '--z-opacity', '--z-enter', '--z-origin', '--z-persp'].forEach((p) =>
          s.el.style.removeProperty(p)
        );
        s.last = null;
      });
    };

    const update = () => {
      frame = 0;
      if (dirty) measure();
      const vh = window.innerHeight;
      const y = window.scrollY;
      const cfg = mqMobile.matches ? PROFILES.mobile : PROFILES.desktop;

      for (const s of sections) {
        const top = s.top - y;
        const bottom = top + s.height;
        // Fuera de la zona de influencia: no se escribe nada (no es visible).
        if (bottom < -vh * 0.25 || top > vh * 1.25) continue;

        const enter = easeOutCubic(clamp((vh - top) / (vh * ENTER_SPAN)));
        const exit = easeInQuad(clamp(1 - bottom / (vh * EXIT_SPAN)));
        let progress = enter < 1 ? enter - 1 : exit;
        progress = Math.round(progress * 1000) / 1000;

        const origin = Math.round(clamp(y + vh / 2 - s.top, 0, s.height));
        if (s.last && s.last.progress === progress && Math.abs(s.last.origin - origin) < 2) continue;
        s.last = { progress, origin };

        const { style } = s.el;
        if (progress === 0) {
          s.el.setAttribute('data-z-state', 'active');
          style.setProperty('--z-progress', '0');
          style.setProperty('--z-enter', '1');
          continue;
        }

        const p = Math.abs(progress);
        const entering = progress < 0;
        const depth = entering ? cfg.depthIn * p : cfg.depthOut * p;
        const scale = entering ? 1 - (1 - cfg.scaleIn) * p : 1 + (cfg.scaleOut - 1) * p;
        const opacity = entering ? cfg.opacityIn + (1 - cfg.opacityIn) * (1 - p) : 1 - (1 - cfg.opacityOut) * p;

        s.el.setAttribute('data-z-state', 'moving');
        style.setProperty('--z-progress', String(progress));
        style.setProperty('--z-depth', `${depth.toFixed(1)}px`);
        style.setProperty('--z-scale', scale.toFixed(4));
        style.setProperty('--z-opacity', opacity.toFixed(3));
        style.setProperty('--z-enter', entering ? enter.toFixed(3) : '1');
        style.setProperty('--z-origin', `${origin}px`);
        style.setProperty('--z-persp', `${cfg.perspective}px`);
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const markDirty = () => {
      dirty = true;
      schedule();
    };

    let mutationTimer = 0;
    const mutationObserver = new MutationObserver(() => {
      window.clearTimeout(mutationTimer);
      mutationTimer = window.setTimeout(() => {
        indexItems();
        markDirty();
      }, 120);
    });
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(markDirty) : null;

    const start = () => {
      if (active) return;
      active = true;
      delete stage.dataset.zStatic;
      collect();
      sections.forEach((s) => resizeObserver?.observe(s.el));
      mutationObserver.observe(stage, { childList: true, subtree: true });
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', markDirty);
      document.fonts?.ready.then(markDirty).catch(() => {});
      schedule();
    };

    const stop = () => {
      active = false;
      stage.dataset.zStatic = 'true';
      window.cancelAnimationFrame(frame);
      frame = 0;
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', markDirty);
      reset();
    };

    const applyMotionPreference = () => (mqReduce.matches ? stop() : start());
    const onProfileChange = () => {
      sections.forEach((s) => (s.last = null));
      markDirty();
    };

    applyMotionPreference();
    mqReduce.addEventListener?.('change', applyMotionPreference);
    mqMobile.addEventListener?.('change', onProfileChange);

    return () => {
      stop();
      delete stage.dataset.zStatic;
      window.clearTimeout(mutationTimer);
      mqReduce.removeEventListener?.('change', applyMotionPreference);
      mqMobile.removeEventListener?.('change', onProfileChange);
    };
  }, [stageRef]);

  /* ------------------ Navegación por anclas al punto de foco ------------------ */
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href^="#"]');
      if (!link) return;
      const id = decodeURIComponent(link.getAttribute('href').slice(1));
      if (!id || !document.getElementById(id)) return;
      event.preventDefault();
      navigateToSection(id);
    };

    const onPopState = () => {
      const id = window.location.hash.slice(1);
      if (id) scrollToSection(id);
    };

    document.addEventListener('click', onClick);
    window.addEventListener('popstate', onPopState);

    // Enlace directo con hash (p. ej. /#proyectos): espera al primer layout completo.
    const initialId = window.location.hash.slice(1);
    const initialTimer = initialId ? window.setTimeout(() => scrollToSection(initialId, { smooth: false }), 250) : 0;

    return () => {
      window.clearTimeout(initialTimer);
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);
};

export default useZAxisScroll;
