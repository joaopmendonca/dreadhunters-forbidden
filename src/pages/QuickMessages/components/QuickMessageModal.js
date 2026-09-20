import { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';
import Modal, { MODAL_SIZES } from '../../../shared/components/Modal';
import TextArea from '../../../shared/components/TextArea';
import Button from '../../../shared/components/Button';
import PhotoInput from '../../../shared/components/PhotoInput';
import { buildMediaSrc } from '../utils';
import { ACCEPTED_MEDIA_TYPES, CHANNEL_TYPE_OPTIONS, MESSAGES, TEXT_MAX_LENGTH } from '../constants';
import styles from '../styles/QuickMessageModal.module.css';

export default function QuickMessageModal({ isOpen, onClose, onSave, initialData = {} }) {
  const { enqueueSnackbar } = useSnackbar();
  const [form, setForm] = useState({
    text: '',
    channelTypes: [],
    active: true
  });
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setForm({
      text: initialData.text || '',
      channelTypes: initialData.channelTypes || [],
      active: initialData.active !== undefined ? initialData.active : true
    });
    setMediaFile(null);
    setMediaPreview(initialData.mediaUrl ? buildMediaSrc(initialData.mediaUrl) : '');
  }, [initialData, isOpen]);

  const changeField = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const toggleChannelType = (value) => {
    setForm(f => {
      const has = f.channelTypes.includes(value);
      return {
        ...f,
        channelTypes: has
          ? f.channelTypes.filter(t => t !== value)
          : [...f.channelTypes, value]
      };
    });
  };

  const handleFileChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaFile(file);
    setMediaPreview(URL.createObjectURL(file));
  };

  const handleRemoveMedia = () => {
    setMediaFile(null);
    setMediaPreview('');
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (!form.text.trim()) {
      enqueueSnackbar(MESSAGES.VALIDATION_ERROR_TEXT, { variant: 'error' });
      return;
    }
    if (form.text.length > TEXT_MAX_LENGTH) {
      enqueueSnackbar(MESSAGES.VALIDATION_ERROR_LENGTH, { variant: 'error' });
      return;
    }
    if (form.channelTypes.length === 0) {
      enqueueSnackbar(MESSAGES.VALIDATION_ERROR_CHANNELS, { variant: 'error' });
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('text', form.text.trim());
      fd.append('channelTypes', JSON.stringify(form.channelTypes));
      fd.append('active', form.active);
      if (mediaFile) {
        fd.append('media', mediaFile);
      }

      await onSave(fd, initialData._id);
      onClose();
    } catch (err) {
      // Erro já tratado no hook
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData._id ? 'Editar Mensagem Rápida' : 'Nova Mensagem Rápida'}
      size={MODAL_SIZES.MEDIUM}
      closeOnOverlayClick
    >
      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <div className={styles.modalBody}>
            <div className={styles.field}>
              <label>Texto</label>
              <TextArea
                value={form.text}
                onChange={e => changeField('text', e.target.value)}
                placeholder="Texto da mensagem rápida"
                rows={3}
                maxLength={TEXT_MAX_LENGTH}
                disabled={saving}
                required
              />
              <span className={styles.charHint}>
                {form.text.length}/{TEXT_MAX_LENGTH} caracteres
              </span>
            </div>

            <div className={styles.field}>
              <label>Tipos de canal</label>
              <div className={styles.channelCheckboxes}>
                {CHANNEL_TYPE_OPTIONS.map(opt => (
                  <label key={opt.value} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={form.channelTypes.includes(opt.value)}
                      onChange={() => toggleChannelType(opt.value)}
                      disabled={saving}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <div className={styles.field}>
              <label>Imagem ou GIF (opcional)</label>
              <PhotoInput
                file={mediaFile}
                previewUrl={mediaPreview}
                onFileChange={handleFileChange}
                onRemove={handleRemoveMedia}
                accept={ACCEPTED_MEDIA_TYPES}
                disabled={saving}
                placeholderLabel="Escolher imagem/GIF"
              />
            </div>

            <div className={styles.checkboxField}>
              <input
                type="checkbox"
                id="active"
                checked={form.active}
                onChange={e => changeField('active', e.target.checked)}
                disabled={saving}
              />
              <label htmlFor="active">Ativa</label>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer alignment="between">
          <Button
            backgroundColor="var(--dark-3)"
            textColor="var(--light)"
            hoverColor="var(--gold)"
            onClick={onClose}
            disabled={saving}
            type="button"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            backgroundColor="var(--maroon)"
            textColor="#fff"
            hoverColor="#a00030"
            disabled={saving}
          >
            {saving ? 'Salvando…' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
