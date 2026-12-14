// jest-dom adds custom jest matchers for asserting on DOM nodes.
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// @testing-library/react@13 llama internamente a ReactDOMTestUtils.act, deprecado desde React 18.3.
// Es un aviso de la dependencia (no del código del sitio); se filtra solo ese mensaje exacto.
// Al actualizar a @testing-library/react >= 15 este filtro puede eliminarse.
const originalError = console.error;
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    if (typeof args[0] === 'string' && args[0].includes('ReactDOMTestUtils.act')) return;
    originalError(...args);
  });
});
afterAll(() => {
  console.error.mockRestore?.();
});
