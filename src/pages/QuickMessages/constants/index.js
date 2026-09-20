export const MESSAGES = {
  FETCH_ERROR: 'Erro ao buscar mensagens rápidas',
  DELETE_SUCCESS: 'Mensagem excluída com sucesso!',
  DELETE_ERROR: 'Erro ao excluir mensagem',
  DELETE_CONFIRM: 'Confirma exclusão desta mensagem rápida?',
  SAVE_SUCCESS_CREATE: 'Mensagem criada com sucesso!',
  SAVE_SUCCESS_UPDATE: 'Mensagem atualizada com sucesso!',
  SAVE_ERROR: 'Erro ao salvar mensagem',
  VALIDATION_ERROR_TEXT: 'Informe o texto da mensagem',
  VALIDATION_ERROR_LENGTH: 'O texto deve ter no máximo 120 caracteres',
  VALIDATION_ERROR_CHANNELS: 'Selecione ao menos um tipo de canal'
};

export const TEXT_MAX_LENGTH = 120;

export const CHANNEL_TYPE_OPTIONS = [
  { value: 'geral', label: 'Geral' },
  { value: 'dm', label: 'Privado (DM)' },
  { value: 'party', label: 'Party' }
];

export const CHANNEL_TYPE_LABELS = {
  geral: 'Geral',
  dm: 'Privado',
  party: 'Party'
};

export const ACCEPTED_MEDIA_TYPES = 'image/jpeg,image/png,image/gif';
