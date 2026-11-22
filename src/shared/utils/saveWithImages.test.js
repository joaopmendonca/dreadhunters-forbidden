import { saveWithImages, imageFailureMessage } from './saveWithImages';

const file = () => new File(['x'], 'a.png', { type: 'image/png' });

function fakeApi({ failImage = false, unauthorized = false } = {}) {
  const calls = [];
  const imageError = () => {
    const err = new Error('fail');
    err.response = { status: unauthorized ? 401 : 400, data: { message: 'Formato não suportado' } };
    return err;
  };
  return {
    calls,
    post: jest.fn(async (url, body) => {
      calls.push(['post', url, body]);
      if (url.endsWith('/icon') && failImage) throw imageError();
      return { data: { _id: 'new1' } };
    }),
    put: jest.fn(async (url, body) => { calls.push(['put', url, body]); return { data: { _id: 'e1' } }; }),
    delete: jest.fn(async (url) => { calls.push(['delete', url]); return {}; })
  };
}

test('cria o recurso em JSON e depois envia a imagem para o id novo', async () => {
  const api = fakeApi();
  const out = await saveWithImages(api, 'enemies', { data: { name: 'A' }, images: { icon: { file: file() } } });
  expect(api.calls[0]).toEqual(['post', '/enemies', { name: 'A' }]);
  expect(api.calls[1][1]).toBe('/enemies/new1/icon');
  expect(api.calls[1][2]).toBeInstanceOf(FormData);
  expect(api.calls[1][2].get('file')).toBeInstanceOf(File);
  expect(out).toMatchObject({ id: 'new1', failures: [] });
});

test('edita por PUT com id explícito e remove a imagem marcada', async () => {
  const api = fakeApi();
  await saveWithImages(api, 'items', { id: 'e1', data: { name: 'B' }, images: { icon: { remove: true } } });
  expect(api.calls).toEqual([['put', '/items/e1', { name: 'B' }], ['delete', '/items/e1/icon']]);
});

test('sem mudança de imagem só salva o recurso', async () => {
  const api = fakeApi();
  await saveWithImages(api, 'skills', { id: 'e1', data: {}, images: { icon: null } });
  expect(api.calls).toHaveLength(1);
});

test('falha só da imagem não derruba o save e vira aviso', async () => {
  const api = fakeApi({ failImage: true });
  const out = await saveWithImages(api, 'enemies', { id: 'e1', data: {}, images: { icon: { file: file() } } });
  expect(out.failures).toEqual([{ slot: 'icon', message: 'Formato não suportado' }]);
  expect(imageFailureMessage('NPC', false, out.failures)).toMatch(/atualizado, mas a imagem não foi salva/);
});

test('401 na imagem sobe para o chamador fazer logout', async () => {
  const api = fakeApi({ failImage: true, unauthorized: true });
  await expect(
    saveWithImages(api, 'enemies', { id: 'e1', data: {}, images: { icon: { file: file() } } })
  ).rejects.toMatchObject({ response: { status: 401 } });
});

test('várias imagens (classes): ícone novo e artwork removida', async () => {
  const api = fakeApi();
  await saveWithImages(api, 'classes', {
    id: 'c1', data: {}, images: { icon: { file: file() }, artwork: { remove: true } }
  });
  expect(api.calls.map((c) => c.slice(0, 2))).toEqual([
    ['put', '/classes/c1'], ['post', '/classes/c1/icon'], ['delete', '/classes/c1/artwork']
  ]);
});
