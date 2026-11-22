import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SmartImage from './index';

test('mostra o esqueleto até carregar e usa lazy loading', () => {
  render(<SmartImage src="https://x.test/a.png" alt="A" className="icone" />);
  const img = screen.getByAltText('A');
  expect(img).toHaveAttribute('loading', 'lazy');
  expect(img.className).toMatch(/loading/);
  fireEvent.load(img);
  expect(screen.getByAltText('A').className).not.toMatch(/loading/);
  expect(screen.getByAltText('A').className).toMatch(/icone/);
});

test('trocar o src recria o <img> e volta ao estado de carregamento', () => {
  const { rerender } = render(<SmartImage src="https://x.test/a.png" alt="A" />);
  const first = screen.getByAltText('A');
  fireEvent.load(first);
  rerender(<SmartImage src="https://x.test/b.png" alt="A" />);
  const second = screen.getByAltText('A');
  expect(second).not.toBe(first);
  expect(second.className).toMatch(/loading/);
});

test('imagem quebrada troca para o fallback embutido', () => {
  render(<SmartImage src="https://x.test/a.png" alt="A" />);
  fireEvent.error(screen.getByAltText('A'));
  expect(screen.getByAltText('A').getAttribute('src')).toMatch(/^data:image\/svg\+xml/);
});

test('sem src mostra o fallback sem tentar baixar nada', () => {
  render(<SmartImage src="" alt="A" />);
  expect(screen.getByAltText('A').getAttribute('src')).toMatch(/^data:image\/svg\+xml/);
});
