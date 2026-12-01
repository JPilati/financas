import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const SESSION_COOKIE = 'token';
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function signSessionToken(userId: string) {
  return jwt.sign({}, env.JWT_SECRET, { subject: userId, expiresIn: '7d' });
}

/** Retorna o id do usuário, ou null se o token for inválido ou expirado. */
export function verifySessionToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    return typeof payload === 'object' && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}
