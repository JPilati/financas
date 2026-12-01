import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.js';
import { SESSION_COOKIE, verifySessionToken } from '../lib/jwt.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Preenchido pelo middleware `authenticate`; só existe nas rotas protegidas por ele. */
      userId: string;
    }
  }
}

export const authenticate: RequestHandler = (req, _res, next) => {
  const token: unknown = req.cookies?.[SESSION_COOKIE];
  const userId = typeof token === 'string' ? verifySessionToken(token) : null;
  if (!userId) throw new AppError(401, 'UNAUTHENTICATED', 'Faça login para continuar.');
  req.userId = userId;
  next();
};
