import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PhotoInput from './index';
import { ImageLightboxProvider } from '../ImageLightbox';

const renderInput = (props) =>
  render(
    <ImageLightboxProvider>
      <PhotoInput onFileChange={() => {}} onRemove={() => {}} {...props} />
    </ImageLightboxProvider>
  );

test('sem preview mostra o seletor de arquivo e nenhum indicador', () => {
  renderInput({ previewUrl: '' });
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.queryByAltText('Preview')).toBeNull();
});

test('mostra o indicador de carregamento até a imagem carregar', () => {
  renderInput({ previewUrl: 'https://x.test/a.png' });
  expect(screen.getByRole('status', { name: /carregando/i })).toBeInTheDocument();
  fireEvent.load(screen.getByAltText('Preview'));
  expect(screen.queryByRole('status', { name: /carregando/i })).toBeNull();
});

test('ao trocar a URL, volta a carregar e recria o <img> (sem reaproveitar o anterior)', () => {
  const { rerender } = renderInput({ previewUrl: 'https://x.test/a.png' });
  const first = screen.getByAltText('Preview');
  fireEvent.load(first);
  expect(screen.queryByRole('status', { name: /carregando/i })).toBeNull();

  rerender(
    <ImageLightboxProvider>
      <PhotoInput previewUrl="https://x.test/b.png" onFileChange={() => {}} onRemove={() => {}} />
    </ImageLightboxProvider>
  );
  const second = screen.getByAltText('Preview');
  expect(second).not.toBe(first);
  expect(second).toHaveAttribute('src', 'https://x.test/b.png');
  expect(screen.getByRole('status', { name: /carregando/i })).toBeInTheDocument();
});

test('erro mostra mensagem e "Tentar de novo" recarrega com URL nova', () => {
  renderInput({ previewUrl: 'https://x.test/a.png' });
  fireEvent.error(screen.getByAltText('Preview'));
  expect(screen.getByRole('alert')).toHaveTextContent(/indisponível/i);

  fireEvent.click(screen.getByRole('button', { name: /tentar de novo/i }));
  expect(screen.getByAltText('Preview').getAttribute('src')).toBe('https://x.test/a.png?retry=1');
  expect(screen.queryByRole('alert')).toBeNull();
});

test('busy mostra overlay de processamento e desabilita a remoção', () => {
  renderInput({ previewUrl: 'blob:abc', busy: true });
  expect(screen.getByRole('status', { name: /processando/i })).toBeInTheDocument();
  expect(screen.getByTitle('Remover foto')).toBeDisabled();
});
