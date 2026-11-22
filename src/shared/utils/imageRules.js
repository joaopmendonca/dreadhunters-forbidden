// Regras de imagem, iguais às do backend (shared/images): JPEG/PNG/GIF/WebP até 2 MB.
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp';
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;
const MIME = /^image\/(jpeg|png|gif|webp)$/i;

export function validateImageFile(file) {
  if (!file) return 'Nenhum arquivo selecionado.';
  if (!MIME.test(file.type)) return 'Formato não suportado. Use JPEG, PNG, GIF ou WebP.';
  if (file.size > IMAGE_MAX_BYTES) return 'Arquivo muito grande. O limite é de 2 MB.';
  return '';
}

// Aceita File, FileList/array ou o evento de um <input type="file">.
export function pickFile(input) {
  if (!input) return null;
  if (typeof File !== 'undefined' && input instanceof File) return input;
  if (input.target?.files) return input.target.files[0] || null;
  if (input.length && input[0]) return input[0];
  return null;
}
