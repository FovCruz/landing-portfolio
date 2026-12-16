import { fireEvent, render, screen } from '@testing-library/react';
import '../i18n';
import EntityEditor from './EntityEditor';
import { KINDS } from './schemas';
import CertBadge, { framingOf } from '../components/ui/CertBadge';

test('framingOf: certificaciones antiguas sin campos usan zoom 1 y desplazamiento 0, y acota valores', () => {
  expect(framingOf({})).toEqual({ scale: 1, offsetX: 0, offsetY: 0 });
  expect(framingOf({ imageScale: '1.4', imageOffsetX: -12, imageOffsetY: 99 })).toEqual({ scale: 1.4, offsetX: -12, offsetY: 30 });
  expect(framingOf({ imageScale: 'abc', imageOffsetX: null })).toEqual({ scale: 1, offsetX: 0, offsetY: 0 });
});

test('CertBadge aplica translate(X%, Y%) scale(Z) a la insignia', () => {
  const { container, rerender } = render(<CertBadge src="/a.webp" alt="x" framing={framingOf({})} />);
  expect(container.querySelector('img').style.transform).toBe('');
  rerender(<CertBadge src="/a.webp" alt="x" framing={framingOf({ imageScale: 1.25, imageOffsetX: 5, imageOffsetY: -10 })} />);
  expect(container.querySelector('img').style.transform).toBe('translate(5%, -10%) scale(1.25)');
});

test('editor de certificación: sliders con vista previa en vivo, Restablecer y persistencia al guardar', () => {
  const schema = KINDS.education;
  const onSave = jest.fn();
  const initial = { id: 'x', type: 'cert', logo: 'logos/inst/x.webp', title: { es: 'Curso', en: 'Course' } }; // sin campos de encuadre
  render(
    <EntityEditor kind="education" schema={schema} fields={schema.fields()} initial={initial} isNew={false} onSave={onSave} onClose={() => {}} stageImage={jest.fn()} asset={(p) => `/${p}`} />
  );
  const zoom = screen.getByLabelText('Zoom');
  expect(zoom).toHaveValue('1');
  expect(zoom).toHaveAttribute('min', '0.8');
  expect(zoom).toHaveAttribute('max', '1.8');
  expect(screen.getByLabelText('Desplazamiento horizontal')).toHaveAttribute('min', '-30');

  const preview = () => document.querySelector('fieldset img').style.transform; // el modal se monta en un portal
  fireEvent.change(zoom, { target: { value: '1.45' } });
  fireEvent.change(screen.getByLabelText('Desplazamiento vertical'), { target: { value: '-8' } });
  expect(preview()).toBe('translate(0%, -8%) scale(1.45)');
  expect(screen.getByText('1.45x')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Guardar cambios/i }));
  expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ imageScale: 1.45, imageOffsetX: 0, imageOffsetY: -8 }));

  fireEvent.click(screen.getByRole('button', { name: /Restablecer/i }));
  expect(preview()).toBe('');
  fireEvent.click(screen.getByRole('button', { name: /Guardar cambios/i }));
  expect(onSave).toHaveBeenLastCalledWith(expect.objectContaining({ imageScale: 1, imageOffsetX: 0, imageOffsetY: 0 }));
});
