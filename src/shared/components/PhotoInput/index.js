import PropTypes from 'prop-types';
import React from 'react';
import FileInput from '../FileInput';
import IconButton from '../IconButton';
import { useImageLightbox } from '../ImageLightbox';
import styles from './PhotoInput.module.css';

const isLocal = (url) => /^(blob:|data:)/i.test(url);

// Estados da imagem: 'loading' → 'ready' | 'error'. O estado é derivado da URL
// (e da tentativa), e não guardado num flag solto: ao trocar a URL, a primeira
// renderização já é 'loading', sem nunca exibir o estado da imagem anterior.
export default function PhotoInput({
  file,
  previewUrl,
  onFileChange,
  onRemove,
  accept,
  disabled,
  busy,
  placeholderLabel,
  contain
}) {
  const { open: openLightbox } = useImageLightbox();
  // A tentativa pertence a uma URL: ao trocar de imagem volta a 0 na mesma
  // renderização, sem depender de um effect.
  const [retry, setRetry] = React.useState({ url: '', n: 0 });
  const [loadedKey, setLoadedKey] = React.useState('');
  const [failedKey, setFailedKey] = React.useState('');
  const imgRef = React.useRef(null);
  const attempt = retry.url === previewUrl ? retry.n : 0;

  // Cada tentativa de "tentar de novo" usa uma URL distinta para furar o cache
  // de uma resposta que falhou.
  const src =
    previewUrl && attempt > 0 && !isLocal(previewUrl)
      ? `${previewUrl}${previewUrl.includes('?') ? '&' : '?'}retry=${attempt}`
      : previewUrl;
  const key = `${previewUrl}|${attempt}`;
  const status = failedKey === key ? 'error' : loadedKey === key ? 'ready' : 'loading';

  // Imagem em cache pode ficar pronta antes do onLoad ser anexado.
  React.useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) setLoadedKey(key);
  }, [key]);

  if (!previewUrl) {
    return (
      <div className={styles.wrapper}>
        <FileInput
          fileName={file?.name}
          onChange={onFileChange}
          accept={accept}
          disabled={disabled || busy}
          buttonLabel={placeholderLabel}
        />
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.previewWrapper} ${contain ? styles.containPreview : ''}`}
        aria-busy={status === 'loading' || busy}
      >
        {status !== 'error' && (
          <img
            // key remonta o <img> a cada URL nova: o navegador nunca mantém o
            // bitmap da imagem anterior na tela enquanto a nova carrega.
            key={key}
            ref={imgRef}
            src={src}
            alt="Preview"
            className={`${styles.preview} ${contain ? styles.contain : ''} ${
              status === 'ready' ? '' : styles.hidden
            }`}
            onLoad={() => setLoadedKey(key)}
            onError={() => setFailedKey(key)}
            onClick={() => status === 'ready' && openLightbox(previewUrl, placeholderLabel || 'Preview')}
            title={status === 'ready' ? 'Ver em tela cheia' : undefined}
          />
        )}

        {status === 'loading' && (
          <div className={styles.skeleton} role="status" aria-label="Carregando imagem">
            <span className={styles.spinner} />
          </div>
        )}

        {status === 'error' && (
          <div className={styles.errorBox} role="alert">
            <span>Imagem indisponível</span>
            {!isLocal(previewUrl) && (
              <button
                type="button"
                className={styles.retryBtn}
                onClick={() => setRetry({ url: previewUrl, n: attempt + 1 })}
              >
                Tentar de novo
              </button>
            )}
          </div>
        )}

        {busy && (
          <div className={styles.busyOverlay} role="status" aria-label="Processando">
            <span className={styles.spinner} />
          </div>
        )}

        <IconButton
          icon={<span>&times;</span>}
          onClick={onRemove}
          hoverColor="var(--accent-red)"
          disabled={disabled || busy}
          className={styles.removeBtn}
          title="Remover foto"
        />
      </div>
    </div>
  );
}

PhotoInput.propTypes = {
  file:             PropTypes.instanceOf(File),
  previewUrl:       PropTypes.string,
  onFileChange:     PropTypes.func.isRequired,
  onRemove:         PropTypes.func.isRequired,
  accept:           PropTypes.string,
  disabled:         PropTypes.bool,
  busy:             PropTypes.bool,
  placeholderLabel: PropTypes.string,
  contain:          PropTypes.bool
};

PhotoInput.defaultProps = {
  file:             null,
  previewUrl:       '',
  accept:           'image/*',
  disabled:         false,
  busy:             false,
  placeholderLabel: 'Escolher foto',
  contain: false
};
