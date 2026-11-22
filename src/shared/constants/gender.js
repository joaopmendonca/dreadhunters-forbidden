// Fonte única das opções de gênero (valores gravados no backend + rótulos da UI).
export const GENDERS = [
  { value: 'male', label: 'Masculino' },
  { value: 'female', label: 'Feminino' },
  { value: 'nonbinary', label: 'Não binário' },
  { value: 'other', label: 'Outro' },
];

export const DEFAULT_GENDER = 'male';

const strip = (s) =>
  String(s).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\s_-]+/g, '');

const ALIASES = {
  male: 'male', masculino: 'male', m: 'male',
  female: 'female', feminino: 'female', f: 'female',
  nonbinary: 'nonbinary', naobinario: 'nonbinary', naobinaria: 'nonbinary', nb: 'nonbinary',
  other: 'other', outro: 'other',
};

// Aceita valor ou rótulo (CSV em português incluso). Vazio → padrão; valor
// desconhecido segue como veio para o backend rejeitar, como antes.
export function normalizeGender(value, fallback = DEFAULT_GENDER) {
  if (value === undefined || value === null || String(value).trim() === '') return fallback;
  return ALIASES[strip(value)] || String(value).trim();
}
