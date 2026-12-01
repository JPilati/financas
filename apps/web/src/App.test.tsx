import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from './App';

afterEach(() => vi.unstubAllGlobals());

it('mostra API online quando /api/health responde', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"status":"ok"}')));
  render(<App />);
  expect(await screen.findByText('API: online')).toBeInTheDocument();
});

it('mostra API offline quando a chamada falha', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rede')));
  render(<App />);
  expect(await screen.findByText('API: offline')).toBeInTheDocument();
});
