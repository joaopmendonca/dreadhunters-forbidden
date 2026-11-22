import { imageUrl } from './imageUrl';

// baseURL de teste vem do .env (REACT_APP_API_BASE_URL); a raiz é a mesma sem /api.
const root = () => imageUrl('/uploads/x.png').replace('/uploads/x.png', '');

test('vazio devolve string vazia e blob/data passam direto', () => {
  expect(imageUrl('')).toBe('');
  expect(imageUrl(null)).toBe('');
  expect(imageUrl('blob:abc')).toBe('blob:abc');
  expect(imageUrl('data:image/png;base64,AAA')).toBe('data:image/png;base64,AAA');
});

test('caminho relativo ganha a raiz da API', () => {
  expect(imageUrl('/uploads/a.png')).toBe(`${root()}/uploads/a.png`);
  expect(imageUrl('uploads/a.png')).toBe(`${root()}/uploads/a.png`);
});

test('URL absoluta de /uploads em outro host é reescrita para o host atual', () => {
  expect(imageUrl('https://dreadhunters.cloud/uploads/a.png')).toBe(`${root()}/uploads/a.png`);
  expect(imageUrl('http://old.host/uploads/a.png?v=2')).toBe(`${root()}/uploads/a.png?v=2`);
});

test('URL absoluta fora de /uploads não é alterada', () => {
  expect(imageUrl('https://cdn.example.com/img/a.png')).toBe('https://cdn.example.com/img/a.png');
});
