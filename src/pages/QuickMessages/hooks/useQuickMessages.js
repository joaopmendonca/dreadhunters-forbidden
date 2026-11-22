import { useCallback, useState } from 'react';
import { useSnackbar } from 'notistack';
import api from '../../../config/api';
import { saveWithImages, notifySave } from '../../../shared/utils/saveWithImages';
import { MESSAGES } from '../constants';

export default function useQuickMessages() {
  const { enqueueSnackbar } = useSnackbar();
  const [quickMessages, setQuickMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuickMessages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/quick-messages');
      setQuickMessages(data);
    } catch (err) {
      enqueueSnackbar(MESSAGES.FETCH_ERROR, { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  const handleDelete = async (id) => {
    if (!window.confirm(MESSAGES.DELETE_CONFIRM)) return;
    try {
      await api.delete(`/admin/quick-messages/${id}`);
      enqueueSnackbar(MESSAGES.DELETE_SUCCESS, { variant: 'success' });
      fetchQuickMessages();
    } catch (err) {
      enqueueSnackbar(
        err.response?.data?.message || MESSAGES.DELETE_ERROR,
        { variant: 'error' }
      );
    }
  };

  const handleSave = async (data, id, images) => {
    try {
      const { failures } = await saveWithImages(api, 'admin/quick-messages', { id, data, images });
      notifySave(enqueueSnackbar, {
        successMessage: id ? MESSAGES.SAVE_SUCCESS_UPDATE : MESSAGES.SAVE_SUCCESS_CREATE,
        label: 'Mensagem rápida', isNew: !id, failures
      });
      fetchQuickMessages();
    } catch (err) {
      enqueueSnackbar(
        err.response?.data?.message || MESSAGES.SAVE_ERROR,
        { variant: 'error' }
      );
      throw err;
    }
  };

  return {
    quickMessages,
    loading,
    fetchQuickMessages,
    handleDelete,
    handleSave
  };
}
