import { imageUrl } from '../../../shared/utils/imageUrl';
import api from '../../../config/api';

// Gera a URL completa da mídia (remove "/api" se necessário)
export const buildMediaSrc = (url) => imageUrl(url) || '';
