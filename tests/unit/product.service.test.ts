import { ProductService } from '../../src/services/product.service';
import { InMemoryProductRepository } from '../helpers/in-memory-product.repository';
import { ConflictError, InsufficientStockError, NotFoundError, ValidationError } from '../../src/domain/errors';

describe('ProductService', () => {
  let repo: InMemoryProductRepository;
  let service: ProductService;

  const sampleInput = {
    sku: 'LAPTOP-001',
    name: 'Laptop Pro',
    description: null,
    priceCents: 129900,
    stock: 10,
  };

  beforeEach(() => {
    repo = new InMemoryProductRepository();
    service = new ProductService(repo);
  });

  describe('create', () => {
    it('crea un producto con los datos entregados', async () => {
      const product = await service.create(sampleInput);

      expect(product.id).toBeDefined();
      expect(product.sku).toBe('LAPTOP-001');
      expect(product.stock).toBe(10);
    });

    it('rechaza SKU duplicado', async () => {
      await service.create(sampleInput);

      await expect(service.create(sampleInput)).rejects.toThrow(ConflictError);
    });
  });

  describe('getById', () => {
    it('lanza NotFoundError si el producto no existe', async () => {
      await expect(service.getById('id-inexistente')).rejects.toThrow(NotFoundError);
    });
  });

  describe('adjustStock', () => {
    it('suma stock con delta positivo', async () => {
      const created = await service.create(sampleInput);

      const updated = await service.adjustStock(created.id, 5);

      expect(updated.stock).toBe(15);
    });

    it('resta stock con delta negativo', async () => {
      const created = await service.create(sampleInput);

      const updated = await service.adjustStock(created.id, -4);

      expect(updated.stock).toBe(6);
    });

    it('permite dejar el stock exactamente en 0', async () => {
      const created = await service.create(sampleInput);

      const updated = await service.adjustStock(created.id, -10);

      expect(updated.stock).toBe(0);
    });

    it('rechaza si el stock quedaría negativo', async () => {
      const created = await service.create(sampleInput);

      await expect(service.adjustStock(created.id, -11)).rejects.toThrow(InsufficientStockError);
    });

    it('no modifica el stock cuando falla la validación', async () => {
      const created = await service.create(sampleInput);

      await expect(service.adjustStock(created.id, -50)).rejects.toThrow();

      const unchanged = await service.getById(created.id);
      expect(unchanged.stock).toBe(10);
    });

    it('rechaza delta = 0', async () => {
      const created = await service.create(sampleInput);

      await expect(service.adjustStock(created.id, 0)).rejects.toThrow(ValidationError);
    });

    it('rechaza delta decimal', async () => {
      const created = await service.create(sampleInput);

      await expect(service.adjustStock(created.id, 1.5)).rejects.toThrow(ValidationError);
    });
  });

  describe('remove', () => {
    it('elimina un producto existente', async () => {
      const created = await service.create(sampleInput);

      await service.remove(created.id);

      await expect(service.getById(created.id)).rejects.toThrow(NotFoundError);
    });
  });
});
