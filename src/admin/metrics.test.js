import { render, screen, waitFor } from '@testing-library/react';
import MetricsPanel, { STATS_ENDPOINT } from './MetricsPanel';
import { analyticsBeforeSend, isExcluded, markAdminDevice, NO_TRACK_KEY, trackVisit } from '../utils/analytics';
import { endSession, startSession } from './session';
import '../i18n';

const days = Array.from({ length: 14 }, (_, i) => `2026-12-${String(i + 2).padStart(2, '0')}`);
const STATS = {
  backend: 'kv',
  generatedAt: '2026-12-15T15:55:00-03:00',
  totals: { views: 318, uniques: 142, contacts: 7, conversion: 7 / 142 },
  today: { views: 12, uniques: 9, contacts: 1 },
  last7: { views: 80, uniques: 51, contacts: 3 },
  series: days.map((date, i) => ({ date, views: i * 2, uniques: i, contacts: 0 })),
  rankings: {
    device: [{ label: 'Teléfono Móvil', count: 90 }, { label: 'PC / Desktop', count: 52 }],
    os: [{ label: 'iOS', count: 60 }],
    browser: [{ label: 'Safari Mobile', count: 55 }],
    location: [{ label: '🇨🇱 Santiago, Chile', count: 70 }],
    country: [{ label: '🇨🇱 Chile', count: 130 }],
    referrer: [{ label: 'LinkedIn', count: 40 }],
    lang: [{ label: 'ES', count: 120 }],
  },
  recent: [
    { t: '2026-12-15T15:55:00-03:00', visitorType: 'Nueva visita', location: '🇨🇱 Santiago, RM, Chile', deviceType: 'Teléfono Móvil', os: 'iOS 18.1', browser: 'Safari Mobile 18.1', screen: '390x844', dpr: 3, referrer: 'LinkedIn', lang: 'es', theme: 'dark' },
  ],
};

afterEach(() => {
  endSession();
  localStorage.clear();
  delete global.fetch;
});

test('analítica: excluye la sesión de administrador y el navegador marcado', () => {
  const event = { type: 'pageview', url: 'https://fcruz.vercel.app/' };
  expect(analyticsBeforeSend(event)).toBe(event);
  startSession('admin');
  expect(analyticsBeforeSend(event)).toBeNull();
  endSession();
  markAdminDevice();
  expect(localStorage.getItem(NO_TRACK_KEY)).toBe('1');
  expect(isExcluded()).toBe(true);
});

test('analítica: fuera de producción no envía visitas', async () => {
  global.fetch = jest.fn();
  await trackVisit({ lang: 'es', theme: 'dark' });
  expect(global.fetch).not.toHaveBeenCalled();
});

test('panel de métricas: pide stats con el token y muestra KPIs, gráfico y bitácora', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => STATS });
  render(<MetricsPanel isOpen onClose={() => {}} requestToken={async () => 'tok'} onUnauthorized={() => {}} />);
  await screen.findByText('142');
  expect(global.fetch).toHaveBeenCalledWith(STATS_ENDPOINT, expect.objectContaining({ headers: { Authorization: 'Bearer tok' } }));
  expect(screen.getByText('Conversión a contacto')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /últimos 14 días/i })).toBeInTheDocument();
  expect(screen.getByText('Safari Mobile 18.1')).toBeInTheDocument();
  expect(screen.getAllByText('LinkedIn').length).toBeGreaterThan(0);
});

test('panel de métricas: token rechazado limpia el token y muestra el error', async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({}) });
  const onUnauthorized = jest.fn();
  render(<MetricsPanel isOpen onClose={() => {}} requestToken={async () => 'bad'} onUnauthorized={onUnauthorized} />);
  await waitFor(() => expect(onUnauthorized).toHaveBeenCalled());
  expect(await screen.findByRole('alert')).toHaveTextContent(/token no es válido/i);
});
