import { mapCharactersWithClass, filterCharacters } from './index';

const classes = [{ _id: 'c1', name: 'Hermenêuta' }];

test('resolve a classe quando o backend devolve class populado (objeto)', () => {
  const [ch] = mapCharactersWithClass([{ name: 'A', class: { _id: 'c1', name: 'Hermenêuta' } }], classes);
  expect(ch.className).toBe('Hermenêuta');
  expect(ch.classId).toBe('c1');
});

test('resolve a classe quando vem só o id e mostra — quando não há classe', () => {
  const [a, b] = mapCharactersWithClass([{ name: 'A', class: 'c1' }, { name: 'B', class: null }], classes);
  expect(a.className).toBe('Hermenêuta');
  expect(b.className).toBe('—');
});

test('filtro por classe usa o id normalizado', () => {
  const list = mapCharactersWithClass(
    [{ name: 'A', class: { _id: 'c1', name: 'Hermenêuta' } }, { name: 'B', class: null }], classes);
  expect(filterCharacters(list, '', 'c1').map((c) => c.name)).toEqual(['A']);
});
