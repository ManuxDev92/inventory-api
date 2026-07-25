/**
 * Variables de entorno para el entorno de test.
 * Se cargan ANTES de importar cualquier módulo de src/, para que la validación
 * de env.ts encuentre todo lo que necesita y no mate el proceso.
 */
process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
process.env.LOG_LEVEL = 'fatal';
