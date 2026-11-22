import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CurrencyModal from './CurrencyModal';

beforeEach(() => {
  global.URL.createObjectURL = jest.fn(() => 'blob:preview');
  global.URL.revokeObjectURL = jest.fn();
});

const existing = { _id: 'c1', name: 'Ouro', symbol: 'G', description: '', iconUrl: '/uploads/ouro.png' };

function setup(props = {}) {
  const onSave = jest.fn().mockResolvedValue(undefined);
  const onClose = jest.fn();
  render(<CurrencyModal isOpen onClose={onClose} onSave={onSave} initialData={existing} {...props} />);
  return { onSave, onClose };
}

test('mostra a imagem atual e salvar sem mexer não gera mudança de imagem', async () => {
  const { onSave } = setup();
  expect(screen.getByAltText('Preview')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /salvar/i }));
  await waitFor(() => expect(onSave).toHaveBeenCalled());
  expect(onSave).toHaveBeenCalledWith(
    { name: 'Ouro', symbol: 'G', description: '' }, 'c1', { icon: null }
  );
});

test('remover é pendente: some o preview e só vai ao servidor ao salvar', async () => {
  const { onSave } = setup();
  fireEvent.click(screen.getByTitle('Remover foto'));
  expect(screen.queryByAltText('Preview')).toBeNull();
  expect(screen.getByText(/será removida ao salvar/i)).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled(); // nada foi enviado ainda

  fireEvent.click(screen.getByRole('button', { name: /salvar/i }));
  await waitFor(() => expect(onSave).toHaveBeenCalled());
  expect(onSave.mock.calls[0][2]).toEqual({ icon: { remove: true } });
});

test('cancelar descarta a remoção pendente (nenhuma chamada ao servidor)', () => {
  const { onSave, onClose } = setup();
  fireEvent.click(screen.getByTitle('Remover foto'));
  fireEvent.click(screen.getByRole('button', { name: /cancelar/i }));
  expect(onClose).toHaveBeenCalled();
  expect(onSave).not.toHaveBeenCalled();
});

test('escolher imagem nova vai como { file } e arquivo inválido é recusado na hora', async () => {
  const { onSave } = setup({ initialData: { ...existing, iconUrl: '' } });
  const input = document.querySelector('input[type="file"]');

  fireEvent.change(input, { target: { files: [new File(['x'], 'a.pdf', { type: 'application/pdf' })] } });
  expect(await screen.findByRole('alert')).toHaveTextContent(/formato não suportado/i);

  fireEvent.change(input, { target: { files: [new File(['x'], 'ok.png', { type: 'image/png' })] } });
  fireEvent.click(screen.getByRole('button', { name: /salvar/i }));
  await waitFor(() => expect(onSave).toHaveBeenCalled());
  expect(onSave.mock.calls[0][2].icon.file).toBeInstanceOf(File);
});
