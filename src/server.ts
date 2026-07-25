import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { prisma } from './db/prisma';
import { PrismaProductRepository } from './repositories/product.prisma.repository';

const app = createApp({ productRepository: new PrismaProductRepository(prisma) });

const server = app.listen(env.PORT, () => {
  logger.info(`🚀 API escuchando en http://localhost:${env.PORT} [${env.NODE_ENV}]`);
});

/** Apagado ordenado: termina requests en curso y cierra la DB antes de morir. */
const shutdown = async (signal: string): Promise<void> => {
  logger.info(`${signal} recibido, cerrando...`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Cierre completo');
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
