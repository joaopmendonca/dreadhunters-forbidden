import { useEffect, useState } from 'react';
import Modal, { MODAL_SIZES } from '../../../shared/components/Modal';
import TextInput from '../../../shared/components/TextInput';
import TextArea from '../../../shared/components/TextArea';
import Button from '../../../shared/components/Button';
import ImageField from '../../../shared/components/ImageField';
import { useImageField } from '../../../shared/hooks/useImageField';
import { DEFAULT_MAX_ITEMS, DEFAULT_ORDER } from '../constants';
import styles from '../styles/EquipmentSlotModal.module.css';

export default function EquipmentSlotModal({ isOpen, onClose, onSave, initialData = {} }) {
  const [form, setForm] = useState({
    key: '',
    name: '',
    description: '',
    maxItems: DEFAULT_MAX_ITEMS,
    order: DEFAULT_ORDER,
    active: true
  });
  const [saving, setSaving] = useState(false);
  const icon = useImageField(initialData.iconUrl, initialData._id);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData._id) {
      setForm({
        key: initialData.key || '',
        name: initialData.name || '',
        description: initialData.description || '',
        maxItems: initialData.maxItems || DEFAULT_MAX_ITEMS,
        order: initialData.order || DEFAULT_ORDER,
        active: initialData.active !== undefined ? initialData.active : true
      });

    } else {
      setForm({
        key: '',
        name: '',
        description: '',
        maxItems: DEFAULT_MAX_ITEMS,
        order: DEFAULT_ORDER,
        active: true
      });
    }

    icon.reset();
  }, [initialData, isOpen]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        key: form.key.trim().toLowerCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        maxItems: form.maxItems,
        order: form.order,
        active: form.active
      };

      await onSave(payload, initialData._id, { icon: icon.change });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData._id ? 'Editar Slot de Equipamento' : 'Novo Slot de Equipamento'}
      size={MODAL_SIZES.MEDIUM}
      closeOnOverlayClick
    >
      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <div className={styles.modalBody}>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Key</label>
                <TextInput
                  value={form.key}
                  onChange={(e) => handleChange('key', e.target.value)}
                  placeholder="ex: head, left_hand"
                  required
                  disabled={saving}
                />
              </div>

              <div className={styles.field}>
                <label>Nome</label>
                <TextInput
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="ex: Cabeca"
                  required
                  disabled={saving}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label>Descricao</label>
              <TextArea
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Descricao do slot"
                rows={3}
                disabled={saving}
              />
            </div>

            <div className={styles.field}>
              <label>Icone</label>
              <ImageField field={icon} placeholderLabel="Escolher icone" disabled={saving} busy={saving} />
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label>Maximo de Itens</label>
                <TextInput
                  type="number"
                  min={1}
                  value={form.maxItems}
                  onChange={(e) => handleChange('maxItems', parseInt(e.target.value, 10) || 1)}
                  disabled={saving}
                />
              </div>

              <div className={styles.field}>
                <label>Ordem</label>
                <TextInput
                  type="number"
                  value={form.order}
                  onChange={(e) => handleChange('order', parseInt(e.target.value, 10) || 0)}
                  disabled={saving}
                />
              </div>
            </div>

            <div className={styles.checkboxField}>
              <input
                type="checkbox"
                id="active"
                checked={form.active}
                onChange={(e) => handleChange('active', e.target.checked)}
                disabled={saving}
              />
              <label htmlFor="active">Ativo</label>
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
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
