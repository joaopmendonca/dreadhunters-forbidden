import { renderHook, act } from '@testing-library/react';
import { useImageField } from './useImageField';

// O CRA usa resetMocks: o mock precisa ser recriado a cada teste.
beforeEach(() => {
  global.URL.createObjectURL = jest.fn(() => 'blob:preview');
  global.URL.revokeObjectURL = jest.fn();
});

const png = (size = 10) => new File([new Uint8Array(size)], 'a.png', { type: 'image/png' });

test('sem alteração: mostra a imagem gravada e não gera mudança', () => {
  const { result } = renderHook(() => useImageField('https://x.test/a.png', 'r1'));
  expect(result.current.previewUrl).toBe('https://x.test/a.png');
  expect(result.current.change).toBeNull();
});

test('escolher arquivo mostra o preview local e gera { file }', () => {
  const { result } = renderHook(() => useImageField('https://x.test/a.png', 'r1'));
  act(() => { result.current.select(png()); });
  expect(result.current.previewUrl).toBe('blob:preview');
  expect(result.current.change).toEqual({ file: expect.any(File) });
});

test('remover é pendente: some o preview e gera { remove: true }', () => {
  const { result } = renderHook(() => useImageField('https://x.test/a.png', 'r1'));
  act(() => result.current.remove());
  expect(result.current.previewUrl).toBe('');
  expect(result.current.change).toEqual({ remove: true });
  act(() => result.current.reset());
  expect(result.current.previewUrl).toBe('https://x.test/a.png');
  expect(result.current.change).toBeNull();
});

test('remover quando não havia imagem não gera DELETE', () => {
  const { result } = renderHook(() => useImageField('', 'r1'));
  act(() => result.current.remove());
  expect(result.current.change).toBeNull();
});

test('arquivo inválido (formato/tamanho) é recusado com mensagem', () => {
  const { result } = renderHook(() => useImageField('', 'r1'));
  act(() => { result.current.select(new File(['x'], 'a.pdf', { type: 'application/pdf' })); });
  expect(result.current.error).toMatch(/formato/i);
  expect(result.current.change).toBeNull();
  act(() => { result.current.select(png(2 * 1024 * 1024 + 1)); });
  expect(result.current.error).toMatch(/2 MB/);
});

test('trocar de registro descarta o pendente, mesmo com os dois sem imagem', () => {
  const { result, rerender } = renderHook(({ url, id }) => useImageField(url, id), {
    initialProps: { url: '', id: 'A' }
  });
  act(() => { result.current.select(png()); });
  expect(result.current.change).not.toBeNull();
  rerender({ url: '', id: 'B' });
  expect(result.current.change).toBeNull();
  expect(result.current.previewUrl).toBe('');
});
