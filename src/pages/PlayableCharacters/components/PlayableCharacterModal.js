import React, { useEffect, useMemo, useState } from 'react';
import { FaUserAstronaut } from 'react-icons/fa';
import Modal, { MODAL_SIZES, COLUMN_LAYOUTS } from '../../../shared/components/Modal';
import Button from '../../../shared/components/Button';
import Select from '../../../shared/components/Select';
import TextArea from '../../../shared/components/TextArea';
import TextInput from '../../../shared/components/TextInput';
import ImageField from '../../../shared/components/ImageField';
import { useImageField } from '../../../shared/hooks/useImageField';
import { pickFile } from '../../../shared/utils/imageRules';
import StatsRadarChart from '../../../shared/components/StatsRadarChart';
import useStatus from '../../../shared/hooks/useStatus';
import ItemPicker from './ItemPicker';
import ImageCropModal from './ImageCropModal';
import { UNLOCK_TYPES, GENDERS } from '../constants';
import styles from '../styles/PlayableCharacters.module.css';

// Raridade sempre 'common' (back-end força) e atributos base vêm da CLASSE — por isso
// nem raridade nem stats aparecem aqui. Ver docs/prd-migracao-equipes.md [R14].
const emptyForm = {
  _id: '',
  name: '',
  description: '',
  history: '',
  classId: '',
  unlockType: 'starter',
  gender: 'male',
  baseLevel: 1,
  isActive: true,
  meleeWeapon: '',
  firearm: '',
  healingItem: '',
  healingItemQty: 1,
};

const idOf = (v) => (v && typeof v === 'object' ? v._id : v) || '';
const mapToObj = (m) => (m instanceof Map ? Object.fromEntries(m) : m || {});

function formFromData(data) {
  if (!data) return emptyForm;
  const classVal = typeof data.class === 'object' ? data.class?._id : data.class;
  const kit = data.startingKit || {};
  return {
    _id: data._id || '',
    name: data.name || '',
    description: data.description || '',
    history: data.history || '',
    classId: classVal || '',
    unlockType: data.unlockRule?.type || 'starter',
    gender: data.gender || 'male',
    baseLevel: data.baseLevel || 1,
    isActive: data.isActive !== false,
    meleeWeapon: idOf(kit.meleeWeapon),
    firearm: idOf(kit.firearm),
    healingItem: idOf(kit.healingItem),
    healingItemQty: kit.healingItemQty || 1,
  };
}

// Radar dos atributos base da classe — mesma construção da tela de Classes
// (StatsRadarChart + useStatus), só que somente leitura aqui.
function ClassStatsPreview({ cls, baseStatus }) {
  if (!cls) {
    return <p className={styles.hint}>Selecione uma classe para ver os atributos iniciais.</p>;
  }
  const distribution = mapToObj(cls.baseStats);
  const hasAnyStat = baseStatus.some((s) => Number(distribution[s.nome]) > 0);

  return (
    <div className={styles.statPreview}>
      <div className={styles.statPreviewHead}>
        Atributos iniciais — <strong>{cls.name}</strong>
        <span className={styles.statPreviewNote}>somente leitura · vêm da classe</span>
      </div>
      {hasAnyStat ? (
        <StatsRadarChart
          statsDistribution={distribution}
          baseStatus={baseStatus}
          isPercentage={false}
          height={200}
          color="#d4af37"
        />
      ) : (
        <p className={styles.hint}>Esta classe ainda não tem atributos base configurados.</p>
      )}
    </div>
  );
}

export default function PlayableCharacterModal({ isOpen, onClose, onSave, initialData = null, classes = [], items = [] }) {
  const equipmentItems = (items || []).filter((i) => i.type === 'equipment');
  const consumableItems = (items || []).filter((i) => i.type === 'consumable');
  const { baseStatus } = useStatus();

  // Estado inicial já calculado do registro: a primeira renderização nunca
  // mostra o formulário/imagens do personagem anterior (antes isso só era
  // corrigido por um useEffect, depois do primeiro paint).
  const [form, setForm] = useState(() => formFromData(initialData));
  // Imagens pendentes até Salvar (escolher, recortar ou remover não toca no servidor).
  const portrait = useImageField(initialData?.portraitUrl, initialData?._id);
  const artwork = useImageField(initialData?.artworkUrl, initialData?._id);
  const [saving, setSaving] = useState(false);
  const [cropSourceFile, setCropSourceFile] = useState(null); // arquivo bruto aguardando recorte manual

  const selectedClass = useMemo(
    () => classes.find((c) => String(c._id) === String(form.classId)) || null,
    [classes, form.classId]
  );

  useEffect(() => {
    if (!isOpen) return;
    setForm(formFromData(initialData));
    portrait.reset();
    artwork.reset();
  }, [isOpen, initialData]);

  // Retrato passa pelo recorte manual antes de virar o arquivo de verdade —
  // o usuário escolhe qual parte da imagem fica no quadrado, em vez do
  // back-end cortar sempre o centro sem avisar.
  const onPortrait = (input) => {
    const f = pickFile(input);
    if (f) setCropSourceFile(f); // abre o modal de recorte (ver <ImageCropModal> abaixo)
  };

  const handleCropConfirm = (croppedFile) => {
    portrait.select(croppedFile); // valida formato/tamanho do arquivo recortado
    setCropSourceFile(null);
  };

  const handleCropCancel = () => setCropSourceFile(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.classId) return; // classe é obrigatória (fonte dos atributos)
    setSaving(true);
    try {
      const unlockRule = { type: form.unlockType };
      const startingKit = {
        meleeWeapon: form.meleeWeapon || null,
        firearm: form.firearm || null,
        healingItem: form.healingItem || null,
        healingItemQty: Math.max(1, Number(form.healingItemQty) || 1),
      };
      const payload = {
        name: form.name,
        description: form.description || '',
        history: form.history || '',
        class: form.classId,
        gender: form.gender,
        baseLevel: Number(form.baseLevel) || 1,
        isActive: form.isActive,
        unlockRule,
        startingKit,
      };
      await onSave(payload, form._id || undefined, { portrait: portrait.change, artwork: artwork.change });
    } catch {
      // erro tratado no hook
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={form._id ? 'Editar Personagem Jogável' : 'Novo Personagem Jogável'}
      icon={<FaUserAstronaut />}
      size={MODAL_SIZES.XLARGE}
      closeOnOverlayClick={!saving}
    >
      <form onSubmit={handleSubmit}>
        <Modal.Body columns={COLUMN_LAYOUTS.DOUBLE}>
          {/* ───────── Coluna 1 — Ficha ───────── */}
          <div className={styles.column}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Identidade</h3>
              <div className={styles.field}>
                <label>Nome</label>
                <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Bermond" required disabled={saving} />
              </div>
              <div className={styles.field}>
                <label>Descrição</label>
                <TextArea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Como este personagem é apresentado ao jogador." disabled={saving} />
              </div>
              <div className={styles.field}>
                <label>História <span className={styles.optional}>(opcional)</span></label>
                <TextArea value={form.history} onChange={(e) => setForm({ ...form, history: e.target.value })} rows={4} placeholder="Lore / background do personagem." disabled={saving} />
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Classe &amp; atributos</h3>
              <div className={styles.emphasisBox}>
                <div className={styles.field}>
                  <label>Classe <span className={styles.req}>*</span></label>
                  <Select
                    value={form.classId}
                    onChange={(val) => setForm({ ...form, classId: val })}
                    options={[{ value: '', label: 'Selecione a classe' }, ...classes.map((c) => ({ value: c._id, label: c.name }))]}
                    disabled={saving}
                  />
                </div>
                <p className={styles.hint}>
                  Os atributos base vêm da classe. O jogador distribui os pontos iniciais ao adicionar o personagem à equipe.
                </p>
                <ClassStatsPreview cls={selectedClass} baseStatus={baseStatus || []} />
              </div>
              <div className={styles.row}>
                <div className={styles.field}>
                  <label>Nível base</label>
                  <TextInput type="number" min={1} value={form.baseLevel} onChange={(e) => setForm({ ...form, baseLevel: Math.max(1, +e.target.value) })} disabled={saving} />
                </div>
                <div className={styles.field}>
                  <label>Gênero</label>
                  <Select value={form.gender} onChange={(val) => setForm({ ...form, gender: val })} options={GENDERS} disabled={saving} />
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Disponibilidade</h3>
              <div className={styles.field}>
                <label>Desbloqueio</label>
                <Select value={form.unlockType} onChange={(val) => setForm({ ...form, unlockType: val })} options={UNLOCK_TYPES} disabled={saving} />
              </div>
              <label className={styles.toggleRow}>
                <span>
                  Ativo
                  <span className={styles.toggleHint}>{form.isActive ? 'recrutável no jogo' : 'oculto para os jogadores'}</span>
                </span>
                <input type="checkbox" className={styles.switch} checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} disabled={saving} />
              </label>
            </section>
          </div>

          {/* ───────── Coluna 2 — Apresentação &amp; kit ───────── */}
          <div className={styles.column}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Arte</h3>
              <div className={styles.artRow}>
                <div className={styles.field}>
                  <label>Retrato</label>
                  <ImageField field={portrait} onPick={onPortrait} disabled={saving} busy={saving} />
                  <span className={styles.hint}>Miniatura em listas e formação.</span>
                </div>
                <div className={styles.field}>
                  <label>Ilustração</label>
                  <ImageField field={artwork} contain disabled={saving} busy={saving} />
                  <span className={styles.hint}>Tela de detalhe do personagem.</span>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Kit inicial</h3>
              <p className={styles.hint}>Somado ao inventário da equipe quando o time é criado.</p>
              <div className={styles.field}>
                <label>Arma branca</label>
                <ItemPicker value={form.meleeWeapon} items={equipmentItems} onChange={(val) => setForm({ ...form, meleeWeapon: val })} disabled={saving} />
              </div>
              <div className={styles.field}>
                <label>Arma de fogo</label>
                <ItemPicker value={form.firearm} items={equipmentItems} onChange={(val) => setForm({ ...form, firearm: val })} disabled={saving} />
              </div>
              <div className={styles.field}>
                <label>Item de cura</label>
                <div className={styles.kitHealRow}>
                  <ItemPicker value={form.healingItem} items={consumableItems} onChange={(val) => setForm({ ...form, healingItem: val })} disabled={saving} />
                  <div className={styles.qtyField}>
                    <span>Qtd.</span>
                    <TextInput type="number" min={1} value={form.healingItemQty} onChange={(e) => setForm({ ...form, healingItemQty: Math.max(1, +e.target.value) })} disabled={saving} />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </Modal.Body>

        <Modal.Footer alignment="between">
          <Button type="button" onClick={onClose} variant="secondary" disabled={saving}>Cancelar</Button>
          <Button type="submit" backgroundColor="var(--maroon)" textColor="var(--light)" hoverColor="var(--gold)" disabled={saving || !form.classId}>
            {saving ? 'Salvando…' : 'Salvar'}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>

    <ImageCropModal
      file={cropSourceFile}
      isOpen={!!cropSourceFile}
      onCancel={handleCropCancel}
      onConfirm={handleCropConfirm}
    />
    </>
  );
}
