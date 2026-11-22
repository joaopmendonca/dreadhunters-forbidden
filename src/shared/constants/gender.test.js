import { GENDERS, normalizeGender } from './gender';

test('inclui não binário entre as opções', () => {
  expect(GENDERS.map((g) => g.value)).toEqual(['male', 'female', 'nonbinary', 'other']);
  expect(GENDERS.find((g) => g.value === 'nonbinary').label).toBe('Não binário');
});

test('normalizeGender aceita valor ou rótulo em português', () => {
  expect(normalizeGender('Não binário')).toBe('nonbinary');
  expect(normalizeGender('nao-binario')).toBe('nonbinary');
  expect(normalizeGender('Non Binary')).toBe('nonbinary');
  expect(normalizeGender('Feminino')).toBe('female');
  expect(normalizeGender(' OUTRO ')).toBe('other');
  expect(normalizeGender('')).toBe('male');
  expect(normalizeGender(undefined)).toBe('male');
  expect(normalizeGender('xyz')).toBe('xyz');
});
