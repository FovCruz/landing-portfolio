import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

const mockMatchMedia = (reduce) => {
  window.matchMedia = (query) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  });
};

beforeAll(() => {
  // jsdom no implementa IntersectionObserver (usado por la navegación activa).
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.scrollTo = () => {};
});

beforeEach(() => mockMatchMedia(false));

test('renderiza el hero con nombre y CTAs principales', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: /Fabián Valencia Cruz/i })).toBeInTheDocument();
  expect(screen.getAllByText(/Ver CV en Vivo/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Descargar CV/i).length).toBeGreaterThan(0);
});

test('el motor Z-Axis registra las 6 secciones y deja las capas fijas fuera del stage', () => {
  const { container } = render(<App />);
  const stage = container.querySelector('.z-stage');
  expect(stage).toBeInTheDocument();
  expect(stage.querySelectorAll('[data-z-section]')).toHaveLength(6);
  expect(stage.querySelector('header.fixed')).toBeNull(); // el header fijo no está dentro del stage 3D
  expect(container.querySelector('header.fixed')).toBeInTheDocument();
  expect(stage.hasAttribute('data-z-static')).toBe(false);
});

test('con prefers-reduced-motion el motor queda estático', () => {
  mockMatchMedia(true);
  const { container } = render(<App />);
  expect(container.querySelector('.z-stage')).toHaveAttribute('data-z-static', 'true');
});

test('navbar: exactamente 3 controles (Aa en ciclo, bandera de idioma y tema)', async () => {
  const { container } = render(<App />);
  const header = container.querySelector('header.fixed');
  const sizeBtn = within(header).getAllByRole('button', { name: /Tamaño de texto/i })[0];
  const langBtn = within(header).getAllByRole('button', { name: /Cambiar a inglés/i })[0];
  expect(within(header).getAllByRole('button', { name: /tema/i }).length).toBeGreaterThan(0);
  // 3 controles de preferencias + el botón hamburguesa (solo visible en móvil/tablet)
  expect(header.querySelectorAll('button')).toHaveLength(4);

  // Mediano → Grande → Pequeño → Mediano
  const sizes = [];
  for (let i = 0; i < 3; i += 1) {
    fireEvent.click(sizeBtn);
    // eslint-disable-next-line no-await-in-loop
    await waitFor(() => expect(document.documentElement.dataset.fontSize).not.toBe(sizes[sizes.length - 1] ?? 'md'));
    sizes.push(document.documentElement.dataset.fontSize);
  }
  expect(sizes).toEqual(['lg', 'sm', 'md']);

  fireEvent.click(langBtn);
  await waitFor(() => expect(document.documentElement.lang).toBe('en'));
  expect(screen.getByRole('heading', { level: 1 }).previousSibling.textContent).toMatch(/Hi, I'm/);
  fireEvent.click(within(header).getAllByRole('button', { name: /Switch to Spanish/i })[0]);
  await waitFor(() => expect(document.documentElement.lang).toBe('es'));
});

test('proyectos: móvil 2×2 con "Ver más / Ver menos" y sin etiqueta "Destacado"', async () => {
  // En jsdom matchMedia no coincide con ningún breakpoint → vista móvil.
  const { container } = render(<App />);
  const cards = () => container.querySelectorAll('#proyectos ul.grid > li');
  expect(cards()).toHaveLength(4);
  expect(container.querySelector('#proyectos').textContent).not.toMatch(/Destacado|Featured/);
  expect(screen.queryByRole('navigation', { name: /Paginación de proyectos/i })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Ver más proyectos/i }));
  await waitFor(() => expect(cards().length).toBeGreaterThan(4));
  fireEvent.click(screen.getByRole('button', { name: /Ver menos/i }));
  await waitFor(() => expect(cards()).toHaveLength(4));
});

test.each([
  ['es', /Abrir menú/i, 'Experiencia'],
  ['en', /Open menu/i, 'Experience'],
])('menú móvil (%s): tocar un ítem cierra el menú y desplaza hasta la sección', async (lng, openLabel, itemText) => {
  const scrollSpy = jest.fn();
  window.scrollTo = scrollSpy;
  const { container } = render(<App />);
  const header = container.querySelector('header.fixed');
  if (lng === 'en') {
    fireEvent.click(within(header).getAllByRole('button', { name: /Cambiar a inglés/i })[0]);
    await waitFor(() => expect(document.documentElement.lang).toBe('en'));
  }
  // La sección destino está a 2400px del inicio del documento.
  Object.defineProperty(container.querySelector('#experiencia'), 'offsetTop', { configurable: true, value: 2400 });
  document.body.style.overflow = 'hidden'; // un bloqueo de scroll previo no debe impedir la navegación

  fireEvent.click(within(header).getByRole('button', { name: openLabel }));
  const menu = await waitFor(() => {
    const el = container.querySelector('#mobile-menu');
    expect(el).toBeInTheDocument();
    return el;
  });
  scrollSpy.mockClear();
  const link = within(menu).getByRole('link', { name: itemText });
  expect(fireEvent.click(link)).toBe(false); // el menú maneja el clic (preventDefault), sin salto nativo del hash

  await waitFor(() => expect(scrollSpy).toHaveBeenCalledWith({ top: 2400, behavior: 'smooth' }));
  expect(within(header).getByRole('button', { name: lng === 'es' ? /Abrir menú/i : /Open menu/i })).toHaveAttribute('aria-expanded', 'false');
  expect(document.body.style.overflow).toBe('');
  expect(window.location.hash).toBe('#experiencia');
  await waitFor(() => expect(container.querySelector('#mobile-menu')).not.toBeInTheDocument());

  if (lng === 'en') {
    fireEvent.click(within(header).getAllByRole('button', { name: /Switch to Spanish/i })[0]);
    await waitFor(() => expect(document.documentElement.lang).toBe('es'));
  }
  window.history.replaceState(null, '', '/');
  window.scrollTo = () => {};
});
