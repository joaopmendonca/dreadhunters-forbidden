import { imageUrl } from '../../../shared/utils/imageUrl';

export const buildIconSrc = (url) => imageUrl(url) || '';

export const toPrimitive = value => {
  return value && typeof value === 'object' && 'value' in value ? value.value : value;
};
