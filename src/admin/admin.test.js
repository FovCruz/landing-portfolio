import fs from 'fs';
import path from 'path';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Root from '../Root';
import { defaultContent } from '../data/portfolioData';
import { serializeContent } from './serialize';
import { startSession, endSession } from './session';

beforeAll(() => {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.scrollTo = () => {};
  window.matchMedia = (query) => ({ matches: false, media: query, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
});

afterEach(() => {
  endSession();
  localStorage.clear();
  window.history.pushState(null, '', '/');
});

test('content.js coincide con el serializador (publicar sin cambios no altera el archivo)', () => {
  const file = fs.readFileSync(path.join(__dirname, '../data/content.js'), 'utf8').replace(/\r\n/g, '\n');
  expect(serializeContent(defaultContent)).toBe(file);
});

test('/login_admin muestra el acceso; el sitio público no muestra controles de edición', async () => {
  window.history.pushState(null, '', '/login_admin');
  const { unmount } = render(<Root />);
  expect(await screen.findByRole('heading', { name: /Modo de edición/i }, { timeout: 5000 })).toBeInTheDocument();
  expect(screen.getByLabelText(/Usuario \/ Email/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/GitHub token/i)).toHaveAttribute('type', 'password');
  unmount();

  window.history.pushState(null, '', '/');
  render(<Root />);
  expect(screen.queryByText(/Agregar Proyecto/i)).toBeNull();
  expect(document.querySelector('[contenteditable]')).toBeNull();
});

test('login local (fallback de desarrollo) entra al modo edición', async () => {
  window.history.pushState(null, '', '/login_admin');
  render(<Root />);
  fireEvent.change(await screen.findByLabelText(/Usuario \/ Email/i, {}, { timeout: 5000 }), { target: { value: 'admin' } });
  fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'admin' } });
  fireEvent.click(screen.getByRole('button', { name: /Entrar al modo edición/i }));
  expect(await screen.findByText('Modo Edición Activo', {}, { timeout: 5000 })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/');
});

test('modo edición: agregar un proyecto lo muestra primero y deja borrador', async () => {
  startSession('test');
  render(<Root />);
  fireEvent.click(await screen.findByRole('button', { name: /Agregar Proyecto/i }, { timeout: 5000 }));
  const dialog = await screen.findByRole('dialog');
  fireEvent.change(within(dialog).getByLabelText('Título (ES)'), { target: { value: 'Proyecto de prueba' } });
  fireEvent.change(within(dialog).getByLabelText('Título (EN)'), { target: { value: 'Test project' } });
  fireEvent.change(within(dialog).getByLabelText(/Stack tecnológico/i), { target: { value: 'React, Docker' } });
  fireEvent.click(within(dialog).getByRole('button', { name: /^Agregar$/ }));

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  const firstCard = document.querySelector('#proyectos ul.grid > li');
  expect(firstCard.textContent).toMatch(/Proyecto de prueba/);
  const draft = JSON.parse(localStorage.getItem('kd-admin-draft'));
  expect(draft.content.projects[0]).toMatchObject({ id: 'proyecto-de-prueba', stack: ['React', 'Docker'] });

  // Previsualizar oculta los controles
  fireEvent.click(screen.getByRole('button', { name: /Previsualizar Cambios/i }));
  await waitFor(() => expect(screen.queryByRole('button', { name: /Agregar Proyecto/i })).toBeNull());
});

test('modo edición: los textos del hero se editan inline', async () => {
  startSession('test');
  render(<Root />);
  const name = await screen.findByRole('textbox', { name: 'profile.name' }, { timeout: 5000 });
  name.innerText = 'Nombre Editado';
  fireEvent.blur(name);
  await waitFor(() => expect(JSON.parse(localStorage.getItem('kd-admin-draft')).content.profile.name).toBe('Nombre Editado'));
});

test('publicación: un único commit atómico vía Git Data API, sin force', async () => {
  const { commitFiles } = await import('./github');
  const calls = [];
  const replies = {
    'GET /git/ref/heads/main': { object: { sha: 'parent' } },
    'GET /git/commits/parent': { tree: { sha: 'basetree' } },
    'POST /git/blobs': { sha: 'blob' },
    'POST /git/trees': { sha: 'newtree' },
    'POST /git/commits': { sha: 'abc1234', html_url: 'https://github.com/x/commit/abc1234' },
    'PATCH /git/refs/heads/main': { ref: 'refs/heads/main' },
  };
  global.fetch = jest.fn(async (url, opts) => {
    const key = `${opts.method} ${url.replace(/^.*\/repos\/[^/]+\/[^/]+/, '')}`;
    calls.push({ key, body: opts.body ? JSON.parse(opts.body) : null, auth: opts.headers.Authorization });
    return { ok: true, status: 200, json: async () => replies[key] };
  });
  const res = await commitFiles('tkn', [{ path: 'src/data/content.js', text: 'x' }, { path: 'public/a.webp', blob: new Blob(['img']) }], 'msg');
  expect(res.sha).toBe('abc1234');
  expect(calls.map((c) => c.key)).toEqual([
    'GET /git/ref/heads/main',
    'GET /git/commits/parent',
    'POST /git/blobs',
    'POST /git/blobs',
    'POST /git/trees',
    'POST /git/commits',
    'PATCH /git/refs/heads/main',
  ]);
  expect(calls[3].body.encoding).toBe('base64');
  expect(calls[4].body).toMatchObject({ base_tree: 'basetree', tree: [{ path: 'src/data/content.js' }, { path: 'public/a.webp' }] });
  expect(calls[6].body).toEqual({ sha: 'abc1234', force: false });
  expect(calls.every((c) => c.auth === 'Bearer tkn')).toBe(true);
});
