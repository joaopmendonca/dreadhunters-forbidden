import PropTypes from 'prop-types';
import React from 'react';
import PhotoInput from '../PhotoInput';
import { IMAGE_ACCEPT } from '../../utils/imageRules';
import styles from './ImageField.module.css';

// Campo de imagem padrão: seleção validada, preview, remoção pendente, carregamento e erro.
// `field` vem de useImageField(). `onPick` permite interceptar o arquivo (ex.: recorte).
export default function ImageField({ field, onPick, disabled, busy, contain, placeholderLabel }) {
  return (
    <div className={styles.field}>
      <PhotoInput
        file={field.file}
        previewUrl={field.previewUrl}
        onFileChange={onPick || field.select}
        onRemove={field.remove}
        accept={IMAGE_ACCEPT}
        disabled={disabled}
        busy={busy}
        contain={contain}
        placeholderLabel={placeholderLabel}
      />
      {field.error && <p className={styles.error} role="alert">{field.error}</p>}
      {field.removed && field.change && (
        <p className={styles.hint}>A imagem será removida ao salvar.</p>
      )}
    </div>
  );
}

ImageField.propTypes = {
  field: PropTypes.shape({
    file: PropTypes.any,
    previewUrl: PropTypes.string,
    error: PropTypes.string,
    removed: PropTypes.bool,
    change: PropTypes.any,
    select: PropTypes.func.isRequired,
    remove: PropTypes.func.isRequired
  }).isRequired,
  onPick: PropTypes.func,
  disabled: PropTypes.bool,
  busy: PropTypes.bool,
  contain: PropTypes.bool,
  placeholderLabel: PropTypes.string
};
