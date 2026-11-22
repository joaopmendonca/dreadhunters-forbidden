import React, { useState, useEffect } from 'react';
import { useSnackbar } from 'notistack';
import Modal, { MODAL_SIZES, COLUMN_LAYOUTS } from '../../../shared/components/Modal';
import TextInput from '../../../shared/components/TextInput';
import TextArea from '../../../shared/components/TextArea';
import Select from '../../../shared/components/Select';
import ImageField from '../../../shared/components/ImageField';
import { useImageField } from '../../../shared/hooks/useImageField';
import Button from '../../../shared/components/Button';
import StatsModifiersEditor from './StatsModifiersEditor';
import DurationEditor from './DurationEditor';
import AfflictionEffectsEditor from './AfflictionEffectsEditor';
import RecurringEffectsEditor from './RecurringEffectsEditor';
import DamageEditor from './DamageEditor';
import TargetSelector from './TargetSelector';
import { CostEditor } from './CostEditor';
import api from '../../../config/api';
import { TYPE_OPTIONS } from '../constants';
import styles from '../styles/SkillModal.module.css';

export function SkillModal({
  isOpen,
  onClose,
  onSave,
  initialData = {}
}) {
  const { enqueueSnackbar } = useSnackbar();
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'active',
    levelRequirement: 1,
    classRestrictions: [],
    iconUrl: ''
  });
  const icon = useImageField(initialData.iconUrl, initialData._id);
  const [saving, setSaving] = useState(false);
  const [statsModifiers, setStatsModifiers] = useState({});
  const [duration, setDuration] = useState({ type: 'permanent' });
  const [afflictionEffects, setAfflictionEffects] = useState([]);
  const [recurringEffects, setRecurringEffects] = useState([]);
  const [cost, setCost] = useState({ resources: {}, items: [] });
  const [damage, setDamage] = useState({ formula: '', type: 'none' });
  const [targets, setTargets] = useState(['enemy']);
  const [statusList, setStatusList] = useState([]);
  const [itemsList, setItemsList] = useState([]);

  // Buscar status e itens ao montar
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statusRes, itemsRes] = await Promise.all([
          api.get('/status'),
          api.get('/items')
        ]);
        setStatusList(statusRes.data);
        setItemsList(itemsRes.data);
      } catch (err) {
        console.error('Erro ao carregar status/items:', err);
      }
    };
    if (isOpen) fetchData();
  }, [isOpen]);

  useEffect(() => {
    setForm({
      name: initialData.name || '',
      description: initialData.description || '',
      type: initialData.type || 'active',
      levelRequirement: initialData.levelRequirement ?? 1,
      classRestrictions: initialData.classRestrictions || [],
      iconUrl: initialData.iconUrl || ''
    });
    
    const modifiers = {};
    if (initialData.statsModifiers) {
      if (initialData.statsModifiers instanceof Map) {
        initialData.statsModifiers.forEach((value, key) => {
          modifiers[key] = value;
        });
      } else {
        Object.assign(modifiers, initialData.statsModifiers);
      }
    }
    setStatsModifiers(modifiers);
    
    // Duration
    setDuration(initialData.duration || { type: 'permanent' });
    
    // Affliction Effects
    setAfflictionEffects(initialData.afflictionEffects || []);
    
    // Recurring Effects
    setRecurringEffects(initialData.recurringEffects || []);
    
    // Cost
    setCost(initialData.cost || { resources: {}, items: [] });
    
    // Damage
    setDamage(initialData.damage || { formula: '', type: 'none' });
    
    // Targets
    setTargets(initialData.targets || ['enemy']);
    
    icon.reset();
  }, [initialData, isOpen]);

  const handleChange = (field, val) =>
    setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {};
      payload.name = form.name.trim();
      payload.description = form.description.trim();
      payload.type = form.type;
      payload.levelRequirement = form.levelRequirement;
      payload.classRestrictions = JSON.stringify(form.classRestrictions);
      payload.statsModifiers = JSON.stringify(statsModifiers);
      payload.duration = JSON.stringify(duration);
      payload.afflictionEffects = JSON.stringify(afflictionEffects);
      payload.recurringEffects = JSON.stringify(recurringEffects);
      payload.cost = JSON.stringify(cost);
      payload.damage = JSON.stringify(damage);
      payload.targets = JSON.stringify(targets);
      // Debug
      console.log('Enviando skill:', {
        name: form.name,
        type: form.type,
        damage: damage,
        cost: cost,
        duration: duration,
        targets: targets,
        statsModifiers: statsModifiers,
        afflictionEffects: afflictionEffects,
        recurringEffects: recurringEffects
      });

      await onSave(payload, initialData._id, { icon: icon.change });
      onClose();
    } catch (err) {
      console.error('Erro ao salvar skill:', err);
      enqueueSnackbar('Falha ao salvar skill', { variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={initialData._id ? 'Editar Skill' : 'Nova Skill'}
        size={MODAL_SIZES.FULL}
        closeOnOverlayClick
      >
        <form onSubmit={handleSubmit}>
          <Modal.Body columns={COLUMN_LAYOUTS.DOUBLE}>
            {/* Coluna Esquerda */}
            <div className={styles.column}>
              <div className={styles.section}>
                <span className={styles.sectionTitle}>Identidade</span>

                <div className={styles.field}>
                  <label>Nome da Skill</label>
                  <TextInput
                    value={form.name}
                    onChange={e => handleChange('name', e.target.value)}
                    placeholder="Nome da skill"
                    required
                    disabled={saving}
                  />
                </div>

                <div className={styles.field}>
                  <label>Descrição da Skill</label>
                  <TextArea
                    value={form.description}
                    onChange={e => handleChange('description', e.target.value)}
                    placeholder="Descrição da skill"
                    rows={4}
                    disabled={saving}
                  />
                </div>

                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Tipo</label>
                    <Select
                      value={form.type}
                      onChange={val => handleChange('type', val)}
                      options={TYPE_OPTIONS}
                      disabled={saving}
                    />
                  </div>

                  <div className={styles.field}>
                    <label>Level Mínimo</label>
                    <TextInput
                      type="number"
                      min={1}
                      value={form.levelRequirement}
                      onChange={e => handleChange('levelRequirement', +e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <span className={styles.sectionTitle}>Visuais</span>

                <div className={styles.field}>
                  <label>Ícone</label>
                  <ImageField field={icon} placeholderLabel="Escolher ícone" disabled={saving} busy={saving} />
                </div>
              </div>

              <div className={styles.section}>
                <CostEditor
                  cost={cost}
                  onChange={setCost}
                  disabled={saving}
                  statusList={statusList}
                  itemsList={itemsList}
                />
              </div>

              <div className={styles.section}>
                <DamageEditor
                  damage={damage}
                  onChange={setDamage}
                  disabled={saving}
                  statusList={statusList}
                />
              </div>

              <div className={styles.section}>
                <TargetSelector
                  value={targets}
                  onChange={setTargets}
                />
              </div>
            </div>

            {/* Coluna Direita */}
            <div className={styles.column}>
              <div className={styles.section}>
                <DurationEditor
                  duration={duration}
                  onChange={setDuration}
                  disabled={saving}
                />
              </div>

              <div className={styles.section}>
                <StatsModifiersEditor
                  modifiers={statsModifiers}
                  onChange={setStatsModifiers}
                  disabled={saving}
                />
              </div>

              <div className={styles.section}>
                <AfflictionEffectsEditor
                  effects={afflictionEffects}
                  onChange={setAfflictionEffects}
                  disabled={saving}
                />
              </div>

              <div className={styles.section}>
                <RecurringEffectsEditor
                  effects={recurringEffects}
                  onChange={setRecurringEffects}
                  disabled={saving}
                />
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
    </>
  );
}
