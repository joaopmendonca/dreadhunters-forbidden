import { imageUrl } from '../../../shared/utils/imageUrl';

export const buildImageSrc = (url) => imageUrl(url) || null;

export const equipmentSlotToCSV = (slot) => ({
  key: slot.key || '',
  name: slot.name || '',
  description: slot.description || '',
  maxItems: slot.maxItems || 1,
  order: slot.order || 0,
  active: slot.active ? 'true' : 'false'
});
