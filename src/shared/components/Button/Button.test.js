import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from './index';

test('por padrão não envia o formulário (type=button)', () => {
  const onSubmit = jest.fn((e) => e.preventDefault());
  render(<form onSubmit={onSubmit}><Button>Cancelar</Button></form>);
  fireEvent.click(screen.getByRole('button', { name: /cancelar/i }));
  expect(onSubmit).not.toHaveBeenCalled();
});

test('type="submit" continua enviando o formulário', () => {
  const onSubmit = jest.fn((e) => e.preventDefault());
  render(<form onSubmit={onSubmit}><Button type="submit">Salvar</Button></form>);
  fireEvent.click(screen.getByRole('button', { name: /salvar/i }));
  expect(onSubmit).toHaveBeenCalledTimes(1);
});
