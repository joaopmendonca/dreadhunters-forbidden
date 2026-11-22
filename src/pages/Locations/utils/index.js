import { imageUrl } from '../../../shared/utils/imageUrl';

export const buildIconSrc = (url) => imageUrl(url) || '';
