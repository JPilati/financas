import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: unknown[] = [],
  ) {
    super(message);
  }
}

export const notFoundHandler: RequestHandler = () => {
  throw new AppError(404, 'NOT_FOUND', 'Recurso não encontrado.');
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let error: AppError;
  if (err instanceof AppError) {
    error = err;
  } else if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
    error = new AppError(400, 'VALIDATION_ERROR', 'Dados inválidos.', details);
  } else if (err?.type === 'entity.parse.failed') {
    error = new AppError(400, 'VALIDATION_ERROR', 'O corpo da requisição não é um JSON válido.');
  } else {
    console.error(err);
    error = new AppError(500, 'INTERNAL_ERROR', 'Erro interno do servidor.');
  }
  res.status(error.status).json({
    error: { code: error.code, message: error.message, details: error.details },
  });
};
