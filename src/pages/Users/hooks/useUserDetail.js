// src/pages/Users/hooks/useUserDetail.js
//
// O personagem de jogador legado (user.characters) foi removido — save/roster
// agora vivem em Team/RosterCharacter no backend
// (ver docs/prd-fechamento-backlog-equipes.md Fase 5). Este hook cuida só de
// dados da conta e das roles.

import { useState, useCallback, useEffect } from 'react';
import { useSnackbar } from 'notistack';
import api from '../../../config/api';

export function useUserDetail(userId) {
  const { enqueueSnackbar } = useSnackbar();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [roles, setRoles] = useState([]);
  const [savingRoles, setSavingRoles] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  // Equipes/saves da conta (inspeção read-only)
  const [teams, setTeams] = useState([]);
  const [teamsLoading, setTeamsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/${userId}`);
      setUser(res.data);
      setRoles(res.data.roles || []);
    } catch (err) {
      enqueueSnackbar('Erro ao carregar usuário.', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [userId, enqueueSnackbar]);

  const fetchTeams = useCallback(async () => {
    setTeamsLoading(true);
    try {
      const res = await api.get(`/admin/users/${userId}/teams`);
      setTeams(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setTeams([]);
    } finally {
      setTeamsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchUser();
      fetchTeams();
    }
  }, [userId, fetchUser, fetchTeams]);

  const handleToggleAdmin = () => {
    setIsRoleModalOpen(true);
  };

  const confirmToggleAdmin = async () => {
    setSavingRoles(true);
    const isAdmin = roles.includes('admin');
    const newRoles = isAdmin
      ? roles.filter(r => r !== 'admin')
      : [...roles, 'admin'];

    try {
      await api.patch(`/admin/users/${userId}/roles`, { roles: newRoles });
      setRoles(newRoles);
      setUser(prev => ({ ...prev, roles: newRoles }));
      enqueueSnackbar(`Admin ${isAdmin ? 'removido' : 'concedido'} com sucesso.`, { variant: 'success' });
    } catch {
      enqueueSnackbar('Erro ao atualizar roles.', { variant: 'error' });
    } finally {
      setSavingRoles(false);
      setIsRoleModalOpen(false);
    }
  };

  return {
    user,
    loading,
    roles,
    savingRoles,
    isRoleModalOpen,
    setIsRoleModalOpen,
    handleToggleAdmin,
    confirmToggleAdmin,
    teams,
    teamsLoading,
  };
}
