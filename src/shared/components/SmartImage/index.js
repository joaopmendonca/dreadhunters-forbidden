import PropTypes from 'prop-types';
import React from 'react';
import { imageUrl } from '../../utils/imageUrl';
import styles from './SmartImage.module.css';

// Placeholder (imagem quebrada) embutido: não depende de arquivo nem de rede.
const FALLBACK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#777" stroke-width="1.5">' +
  '<rect width="24" height="24" fill="#242424" stroke="none"/><rect x="4" y="5" width="16" height="14" rx="1.5"/>' +
  '<circle cx="9" cy="10" r="1.5"/><path d="M4 17l5-4 4 3 3-2 4 3"/></svg>';
const FALLBACK = `data:image/svg+xml;utf8,${encodeURIComponent(FALLBACK_SVG)}`;

// <img> com carregamento lazy, esqueleto enquanto baixa e fallback se quebrar.
// Mantém o mesmo elemento <img> (sem wrapper): o className do chamador continua valendo.
// O estado é derivado da URL, então trocar `src` nunca exibe o estado da imagem anterior.
export default function SmartImage({ src, alt, className, ...rest }) {
  const resolved = imageUrl(src);
  const [loadedSrc, setLoadedSrc] = React.useState('');
  const [failedSrc, setFailedSrc] = React.useState('');

  if (!resolved) return <img src={FALLBACK} alt={alt} className={className} {...rest} />;

  const failed = failedSrc === resolved;
  const loaded = loadedSrc === resolved;
  return (
    <img
      key={resolved}
      src={failed ? FALLBACK : resolved}
      alt={alt}
      loading="lazy"
      className={`${className || ''} ${!loaded && !failed ? styles.loading : ''}`.trim()}
      onLoad={() => setLoadedSrc(resolved)}
      onError={() => setFailedSrc(resolved)}
      {...rest}
    />
  );
}

SmartImage.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  className: PropTypes.string
};

SmartImage.defaultProps = { src: '', alt: '', className: '' };
