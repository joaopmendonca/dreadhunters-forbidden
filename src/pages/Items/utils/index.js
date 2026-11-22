import { imageUrl } from '../../../shared/utils/imageUrl';
import api from '../../../config/api';

// Gera a URL completa do ícone (remove "/api" se necessário)
export const buildIconSrc = (url) => imageUrl(url) || '';
