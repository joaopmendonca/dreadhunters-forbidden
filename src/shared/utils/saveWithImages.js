// Sequência única de gravação de um recurso com imagens (contrato do backend):
//   1) POST/PUT do recurso em JSON  2) POST/DELETE /:id/<slot> para cada imagem alterada.
// `images` = { slot: { file } | { remove: true } | null }
// Erros 401 e falha do recurso sobem; falha de imagem é devolvida em `failures`
// (o recurso já está salvo e o usuário pode reenviar só a imagem).
export async function saveWithImages(api, resource, { id, data, images = {}, method = 'put' }) {
  const res = id ? await api[method](`/${resource}/${id}`, data) : await api.post(`/${resource}`, data);
  const savedId = id || res.data?._id;
  const failures = [];

  for (const [slot, change] of Object.entries(images)) {
    if (!change) continue;
    try {
      if (change.file) {
        const form = new FormData();
        form.append('file', change.file);
        await api.post(`/${resource}/${savedId}/${slot}`, form);
      } else if (change.remove) {
        await api.delete(`/${resource}/${savedId}/${slot}`);
      }
    } catch (err) {
      if (err.response?.status === 401) throw err;
      failures.push({ slot, message: err.response?.data?.message || 'erro desconhecido' });
    }
  }
  return { id: savedId, record: res.data, failures };
}

// Texto padrão do aviso quando o recurso foi salvo mas alguma imagem falhou.
export function imageFailureMessage(label, isNew, failures) {
  const detail = failures.map((f) => f.message).join('; ');
  return `${label} ${isNew ? 'criado' : 'atualizado'}, mas a imagem não foi salva: ${detail}. Abra de novo e reenvie a imagem.`;
}

// Toast padrão do resultado: sucesso, ou aviso quando só a imagem falhou.
export function notifySave(enqueueSnackbar, { successMessage, label, isNew, failures }) {
  if (failures.length) {
    enqueueSnackbar(imageFailureMessage(label, isNew, failures), { variant: 'warning' });
  } else {
    enqueueSnackbar(successMessage, { variant: 'success' });
  }
}
