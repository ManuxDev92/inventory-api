/**
 * Errores de dominio. El service lanza estos; el middleware los traduce a HTTP.
 * Ventaja: los services no saben nada de HTTP y son testeables sin Express.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    super(id ? `${resource} con id ${id} no encontrado` : `${resource} no encontrado`, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

export class InsufficientStockError extends AppError {
  constructor(sku: string, requested: number, available: number) {
    super(
      `Stock insuficiente para ${sku}: se solicitaron ${requested}, disponibles ${available}`,
      409,
      'INSUFFICIENT_STOCK',
      { sku, requested, available }
    );
  }
}
