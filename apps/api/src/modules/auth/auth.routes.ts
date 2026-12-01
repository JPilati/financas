import { Router, type CookieOptions, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { SESSION_COOKIE, SESSION_MAX_AGE_MS, signSessionToken } from '../../lib/jwt.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { loginSchema, registerSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/',
};

function setSessionCookie(res: Response, userId: string) {
  res.cookie(SESSION_COOKIE, signSessionToken(userId), {
    ...cookieOptions,
    maxAge: SESSION_MAX_AGE_MS,
  });
}

export function createAuthRouter() {
  const router = Router();

  const credentialsLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    handler: () => {
      throw new AppError(
        429,
        'TOO_MANY_REQUESTS',
        'Muitas tentativas. Tente de novo em alguns minutos.',
      );
    },
  });

  router.post('/register', credentialsLimiter, async (req, res) => {
    const user = await authService.register(registerSchema.parse(req.body));
    setSessionCookie(res, user.id);
    res.status(201).json({ user });
  });

  router.post('/login', credentialsLimiter, async (req, res) => {
    const user = await authService.login(loginSchema.parse(req.body));
    setSessionCookie(res, user.id);
    res.json({ user });
  });

  router.post('/logout', authenticate, (_req, res) => {
    res.clearCookie(SESSION_COOKIE, cookieOptions);
    res.status(204).end();
  });

  router.get('/me', authenticate, async (req, res) => {
    res.json({ user: await authService.getUserById(req.userId) });
  });

  return router;
}
