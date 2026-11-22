import api from '../../config/api';

// Única função de URL de imagem do painel: aceita URL absoluta, blob/data
// (preview local) ou caminho relativo de /uploads.
// Imagens de /uploads gravadas com outro host (ex.: domínio anterior à migração)
// são reescritas para a raiz atual da API, que serve os mesmos arquivos.
export function imageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (/^(blob:|data:)/i.test(url)) return url;
  const root = String(api.defaults.baseURL || '').replace(/\/api\/?$/, '');

  if (/^(https?:)?\/\//i.test(url)) {
    try {
      const parsed = new URL(url, 'https://placeholder.invalid');
      if (parsed.pathname.startsWith('/uploads/')) return `${root}${parsed.pathname}${parsed.search}`;
    } catch {
      // URL malformada: segue como veio
    }
    return url;
  }
  return `${root}${url.startsWith('/') ? '' : '/'}${url}`;
}
