// src/pages/Users/components/TeamsInspector.js
//
// Inspeção read-only de todas as equipes/saves de uma conta.
// Substitui a visão de personagem de jogador legado (removida na Fase 5 do
// backend). Dados de GET /api/admin/users/:id/teams.

import React from 'react';
import Card from '../../../shared/components/Card';
import { formatDate } from '../utils';
import styles from '../styles/UserDetail.module.css';

function KV({ label, children }) {
  return (
    <div className={styles.kvRow}>
      <span className={styles.kvLabel}>{label}</span>
      <span className={styles.kvValue}>{children}</span>
    </div>
  );
}

function StatTable({ base = {}, calculated = {} }) {
  const keys = Array.from(new Set([...Object.keys(base), ...Object.keys(calculated)])).sort();
  if (!keys.length) return <span className={styles.emptyMessage}>—</span>;
  return (
    <table className={styles.statTable}>
      <thead>
        <tr><th>stat</th><th>base</th><th>calculado</th></tr>
      </thead>
      <tbody>
        {keys.map(k => (
          <tr key={k}>
            <td>{k}</td>
            <td>{base[k] ?? '—'}</td>
            <td>{calculated[k] ?? '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Member({ m }) {
  return (
    <details className={styles.memberBlock}>
      <summary className={styles.memberSummary}>
        <strong>{m.name}</strong>
        <span className={styles.memberClass}>{m.class?.name || 'sem classe'}</span>
        <span className={styles.badge}>Nv {m.level}</span>
        <span className={styles.badge}>HP {m.currentHp}/{m.maxHp}</span>
        <span className={styles.badge}>SP {m.currentSp}/{m.maxSp}</span>
        <span className={styles.badge} data-cond={m.condition}>{m.condition}</span>
        {m.formationSlot != null && <span className={styles.badge}>slot {m.formationSlot} · {m.formationRole}</span>}
      </summary>

      <div className={styles.memberBody}>
        <Card.Section title="Identidade">
          <KV label="Template">{m.templateId || '—'}</KV>
          <KV label="XP">{m.xp} / {m.nextLevelXp}</KV>
          <KV label="Pontos de level-up">{m.levelUpPoints}</KV>
          <KV label="Adquirido em">{formatDate(m.acquiredAt)}</KV>
          {m.incapacitatedAt && <KV label="Incapacitado em">{formatDate(m.incapacitatedAt)}</KV>}
          {m.recoverAt && <KV label="Recupera em">{formatDate(m.recoverAt)}</KV>}
        </Card.Section>

        <Card.Section title="Recursos atuais">
          {Object.keys(m.currentResources || {}).length
            ? Object.entries(m.currentResources).map(([k, v]) => <KV key={k} label={k}>{String(v)}</KV>)
            : <span className={styles.emptyMessage}>—</span>}
        </Card.Section>

        <Card.Section title="Atributos">
          {(m.attributes || []).length
            ? m.attributes.map(a => <KV key={a.key} label={a.label || a.key}>{a.value}{a.unidade ? ` ${a.unidade}` : ''}</KV>)
            : <span className={styles.emptyMessage}>—</span>}
        </Card.Section>

        <Card.Section title="Stats (base / calculado)">
          <StatTable base={m.stats} calculated={m.calculatedStats} />
        </Card.Section>

        <Card.Section title="Equipamento">
          {(m.equippedSlots || []).map(s => (
            <KV key={s.slotKey} label={s.slotName || s.slotKey}>
              {s.item?.name || (s.equippedItemId ? s.equippedItemId : '—')}
            </KV>
          ))}
        </Card.Section>

        <Card.Section title="Skills">
          <KV label="Aprendidas">
            {(m.specialSkills || []).length ? m.specialSkills.map(s => `${s.name} (Nv ${s.level})`).join(', ') : '—'}
          </KV>
          <KV label="Aprendíveis agora">
            {(m.learnableSkills || []).filter(s => s.canLearn).map(s => s.name).join(', ') || '—'}
          </KV>
        </Card.Section>

        <Card.Section title="Efeitos ativos">
          {(m.activeEffects || []).length
            ? m.activeEffects.map((e, i) => (
                <KV key={i} label={e.name || `efeito ${i + 1}`}>expira {formatDate(e.endsAt)}</KV>
              ))
            : <span className={styles.emptyMessage}>—</span>}
        </Card.Section>
      </div>
    </details>
  );
}

function TeamCard({ t }) {
  const inTrash = !!t.raw?.deletedAt;
  return (
    <Card className={inTrash ? styles.teamCardTrash : ''}>
      <Card.Header
        title={t.team?.name || '(sem nome)'}
        subtitle={`slot ${t.raw?.slotIndex ?? '—'} · Nv ${t.team?.level ?? 1} (${t.team?.xp ?? 0} XP)`}
      >
        {t.raw?.isActive && <span className={styles.badge} data-tone="ok">ativa</span>}
        {inTrash && <span className={styles.badge} data-tone="warn">lixeira</span>}
        {t.raw?.server && <span className={styles.badge}>{t.raw.server.name} ({t.raw.server.status})</span>}
        {!t.raw?.server && <span className={styles.badge}>sem servidor</span>}
      </Card.Header>

      <Card.Body>
        <KV label="Último acesso">{formatDate(t.raw?.lastPlayedAt)}</KV>
        {inTrash && <KV label="Expurgo em">{formatDate(t.raw?.purgeAt)}</KV>}

        <details className={styles.teamSection} open>
          <summary className={styles.teamSectionTitle}>Membros ({t.members?.length || 0})</summary>
          {(t.members || []).map(m => <Member key={m.rosterCharacterId} m={m} />)}
        </details>

        <details className={styles.teamSection}>
          <summary className={styles.teamSectionTitle}>Inventário ({t.inventory?.length || 0})</summary>
          {(t.inventory || []).length
            ? (
              <ul className={styles.plainList}>
                {t.inventory.map(e => (
                  <li key={e.itemId}>{e.item?.name || e.itemId} <span className={styles.itemQuantity}>× {e.quantity}</span></li>
                ))}
              </ul>
            )
            : <span className={styles.emptyMessage}>Vazio</span>}
        </details>

        <details className={styles.teamSection}>
          <summary className={styles.teamSectionTitle}>Moedas</summary>
          {Object.keys(t.currencies || {}).length
            ? Object.entries(t.currencies).map(([k, v]) => <KV key={k} label={k}>{String(v)}</KV>)
            : <span className={styles.emptyMessage}>—</span>}
        </details>

        <details className={styles.teamSection}>
          <summary className={styles.teamSectionTitle}>Quests</summary>
          <KV label="Ativa">
            {t.activeQuest
              ? `${t.questTitles?.[t.activeQuest.questId]?.title || t.activeQuest.questId} — ${t.activeQuest.phase}`
              : '—'}
          </KV>
          <KV label="Fila">
            {(t.questQueue || []).length
              ? t.questQueue.map(q => t.questTitles?.[q.questId]?.title || q.questId).join(', ')
              : '—'}
          </KV>
          <KV label="Histórico">
            {(t.raw?.questsHistory || []).length
              ? t.raw.questsHistory.map(q => {
                  const id = String(q.questId || '');
                  return `${t.questTitles?.[id]?.title || id}${q.status ? ` (${q.status})` : ''}`;
                }).join(', ')
              : '—'}
          </KV>
        </details>

        <details className={styles.teamSection}>
          <summary className={styles.teamSectionTitle}>Missões diárias</summary>
          {t.raw?.dailyMissions
            ? (
              <>
                <KV label="Ciclo">{t.raw.dailyMissions.dateKey || '—'}</KV>
                <KV label="Resgatadas">{t.raw.dailyMissions.claimedCount ?? 0}</KV>
                <KV label="Entradas">
                  {(t.raw.dailyMissions.entries || []).map(e => `${e.questId}: ${e.status}`).join(', ') || '—'}
                </KV>
              </>
            )
            : <span className={styles.emptyMessage}>—</span>}
        </details>
      </Card.Body>
    </Card>
  );
}

export default function TeamsInspector({ teams, loading }) {
  if (loading) {
    return (
      <Card>
        <Card.Header title="Equipes / Saves" />
        <Card.Body><span className={styles.emptyMessage}>Carregando equipes…</span></Card.Body>
      </Card>
    );
  }

  if (!teams || teams.length === 0) {
    return (
      <Card>
        <Card.Header title="Equipes / Saves" />
        <Card.Body><span className={styles.emptyMessage}>Esta conta não tem nenhuma equipe.</span></Card.Body>
      </Card>
    );
  }

  return (
    <div className={styles.teamsWrap}>
      <h3 className={styles.sectionTitle}>Equipes / Saves ({teams.length})</h3>
      {teams.map(t => <TeamCard key={t.team?.id || Math.random()} t={t} />)}
    </div>
  );
}
