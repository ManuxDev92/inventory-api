import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../../src/app';
import { InMemoryProductRepository } from '../helpers/in-memory-product.repository';

describe('Products API', () => {
  let app: Express;
  let repo: InMemoryProductRepository;

  const validProduct = {
    sku: 'MOUSE-001',
    name: 'Mouse inalámbrico',
    priceCents: 19990,
    stock: 25,
  };

  beforeEach(() => {
    repo = new InMemoryProductRepository();
    app = createApp({ productRepository: repo });
  });

  describe('GET /health', () => {
    it('responde 200 con status ok', async () => {
      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });

  describe('POST /api/v1/products', () => {
    it('crea un producto y devuelve 201', async () => {
      const res = await request(app).post('/api/v1/products').send(validProduct);

      expect(res.status).toBe(201);
      expect(res.body.data.sku).toBe('MOUSE-001');
      expect(res.body.data.id).toBeDefined();
    });

    it('devuelve 400 con SKU en formato inválido', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .send({ ...validProduct, sku: 'sku minúscula!' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('devuelve 400 con precio negativo', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .send({ ...validProduct, priceCents: -100 });

      expect(res.status).toBe(400);
    });

    it('devuelve 409 con SKU duplicado', async () => {
      await request(app).post('/api/v1/products').send(validProduct);

      const res = await request(app).post('/api/v1/products').send(validProduct);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });
  });

  describe('GET /api/v1/products/:id', () => {
    it('devuelve 404 si no existe', async () => {
      const res = await request(app).get('/api/v1/products/no-existe');

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('POST /api/v1/products/:id/stock', () => {
    it('descuenta stock correctamente', async () => {
      const created = await request(app).post('/api/v1/products').send(validProduct);

      const res = await request(app)
        .post(`/api/v1/products/${created.body.data.id}/stock`)
        .send({ delta: -5 });

      expect(res.status).toBe(200);
      expect(res.body.data.stock).toBe(20);
    });

    it('devuelve 409 con detalle cuando el stock es insuficiente', async () => {
      const created = await request(app).post('/api/v1/products').send(validProduct);

      const res = await request(app)
        .post(`/api/v1/products/${created.body.data.id}/stock`)
        .send({ delta: -100 });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('INSUFFICIENT_STOCK');
      expect(res.body.error.details).toEqual({ sku: 'MOUSE-001', requested: 100, available: 25 });
    });
  });

  describe('rutas inexistentes', () => {
    it('devuelve 404 con código ROUTE_NOT_FOUND', async () => {
      const res = await request(app).get('/api/v1/no-existe');

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
    });
  });
});
