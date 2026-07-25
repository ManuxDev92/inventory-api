import express, { type Express } from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import type { ProductRepository } from './domain/product';
import { buildProductRouter } from './routes/product.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { logger } from './config/logger';

/**
 * createApp recibe sus dependencias en lugar de crearlas.
 * Por eso los tests de integración pueden inyectar un repositorio en memoria
 * y correr sin base de datos ni Docker.
 */
export const createApp = (deps: { productRepository: ProductRepository }): Express => {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));
  if (process.env.NODE_ENV !== 'test') {
    app.use(pinoHttp({ logger }));
  }

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
  });

  app.use('/api/v1/products', buildProductRouter(deps.productRepository));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
