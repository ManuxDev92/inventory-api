import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../domain/errors';
import { logger } from '../config/logger';

/** Traduce errores de dominio a respuestas HTTP. Único lugar donde se decide el status code. */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, details: err.details },
    });
    return;
  }

  logger.error({ err }, 'Error no controlado');
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor' },
  });
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    error: { code: 'ROUTE_NOT_FOUND', message: `Ruta ${req.method} ${req.path} no existe` },
  });
};
