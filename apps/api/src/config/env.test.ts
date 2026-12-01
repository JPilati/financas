import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

describe('parseEnv', () => {
  it('lista as variáveis obrigatórias que faltam', () => {
    expect(() => parseEnv({ JWT_SECRET: '' })).toThrow(
      /DATABASE_URL: obrigatória[\s\S]*JWT_SECRET: obrigatória/,
    );
  });

  it('rejeita JWT_SECRET curto e aplica os valores padrão', () => {
    expect(() => parseEnv({ DATABASE_URL: 'postgresql://x', JWT_SECRET: 'curto' })).toThrow(
      /JWT_SECRET: precisa ter pelo menos 32/,
    );
    const env = parseEnv({ DATABASE_URL: 'postgresql://x', JWT_SECRET: 'a'.repeat(32) });
    expect(env).toMatchObject({ API_PORT: 3333, NODE_ENV: 'development' });
  });
});
