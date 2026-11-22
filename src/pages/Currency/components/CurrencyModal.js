import React, { useState, useEffect } from 'react';
import Modal, { MODAL_SIZES, COLUMN_LAYOUTS } from '../../../shared/components/Modal';
import TextInput from '../../../shared/components/TextInput';
import TextArea from '../../../shared/components/TextArea';
import ImageField from '../../../shared/components/ImageField';
import Button from '../../../shared/components/Button';
import { useImageField } from '../../../shared/hooks/useImageField';
import styles from '../styles/CurrencyModal.module.css';

export default function CurrencyModal({ isOpen, onClose, onSave, initialData = {} }) {

  const [form, setForm] = useState({
    _id: '',
    name: '',
    symbol: '',
    description: '',
    iconUrl: ''
  });

  const icon = useImageField(initialData.iconUrl, initialData._id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      _id: initialData._id || '',
      name: initialData.name || '',
      symbol: initialData.symbol || '',
      description: initialData.description || '',
      iconUrl: initialData.iconUrl || ''
    });
    icon.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData, isOpen]);

  const handleChange = (field, value) =>
    setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(
        { name: form.name, symbol: form.symbol, description: form.description },
        form._id,
        { icon: icon.change }
      );
      onClose();
    } catch {
      // Error handled in hook
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={form._id ? 'Editar Moeda' : 'Nova Moeda'}
        size={MODAL_SIZES.MEDIUM}
        closeOnOverlayClick
      >
        <form onSubmit={handleSubmit}>
          <Modal.Body columns={COLUMN_LAYOUTS.SINGLE}>
            <div className={styles.column}>
              <div className={styles.field}>
                <label>Nome</label>
                <TextInput
                  value={form.name}
                  onChange={e => handleChange('name', e.target.value)}
                  placeholder="Nome da moeda"
                  required
                  disabled={saving}
                />
              </div>

              <div className={styles.field}>
                <label>Símbolo</label>
                <TextInput
                  value={form.symbol}
                  onChange={e => handleChange('symbol', e.target.value)}
                  placeholder="Ex: 💰, $, €"
                  required
                  disabled={saving}
                />
              </div>

              <div className={styles.field}>
                <label>Descrição</label>
                <TextArea
                  value={form.description}
                  onChange={e => handleChange('description', e.target.value)}
                  placeholder="Descrição opcional"
                  disabled={saving}
                  rows={3}
                />
              </div>

              <div className={styles.field}>
                <label>Ícone</label>
                <ImageField field={icon} placeholderLabel="Escolher ícone" disabled={saving} busy={saving} />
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
    </>
  );
}
