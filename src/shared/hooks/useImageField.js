import { useCallback, useEffect, useMemo, useState } from 'react';
import { pickFile, validateImageFile } from '../utils/imageRules';
import { imageUrl } from '../utils/imageUrl';

// Estado de UMA imagem num formulário. Tudo é pendente até Salvar:
// escolher arquivo e remover só mudam o preview; Cancelar não toca no servidor.
// `currentUrl` = imagem gravada; `resetKey` = id do registro (descarta o pendente
// ao trocar de registro, mesmo quando ambos estão sem imagem).
export function useImageField(currentUrl = '', resetKey = '') {
  const scope = `${resetKey}|${currentUrl || ''}`;
  const [state, setState] = useState({ scope, file: null, removed: false, error: '' });
  const staged = state.scope === scope ? state : { scope, file: null, removed: false, error: '' };

  const blobUrl = useMemo(() => (staged.file ? URL.createObjectURL(staged.file) : ''), [staged.file]);
  useEffect(() => () => { if (blobUrl) URL.revokeObjectURL(blobUrl); }, [blobUrl]);

  const select = useCallback((input) => {
    const file = pickFile(input);
    if (!file) return false;
    const error = validateImageFile(file);
    setState({ scope, file: error ? null : file, removed: false, error });
    return !error;
  }, [scope]);

  const remove = useCallback(() => setState({ scope, file: null, removed: true, error: '' }), [scope]);
  const reset = useCallback(() => setState({ scope, file: null, removed: false, error: '' }), [scope]);

  const previewUrl = staged.file ? blobUrl : staged.removed ? '' : imageUrl(currentUrl);
  const change = staged.file ? { file: staged.file } : staged.removed && currentUrl ? { remove: true } : null;

  return { previewUrl, file: staged.file, removed: staged.removed, error: staged.error, change, select, remove, reset };
}
