import { randomUUID } from 'node:crypto';
import type {
  CreateProductInput,
  Product,
  ProductRepository,
  UpdateProductInput,
} from '../../src/domain/product';

/**
 * Repositorio en memoria para tests.
 * Permite testear services y endpoints SIN base de datos: tests rápidos y deterministas.
 * En la semana 3 agregarás además tests contra PostgreSQL real en Docker.
 */
export class InMemoryProductRepository implements ProductRepository {
  private items = new Map<string, Product>();

  async findAll({ limit, offset }: { limit: number; offset: number }): Promise<Product[]> {
    return [...this.items.values()]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(offset, offset + limit);
  }

  async findById(id: string): Promise<Product | null> {
    return this.items.get(id) ?? null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    return [...this.items.values()].find((p) => p.sku === sku) ?? null;
  }

  async create(data: CreateProductInput): Promise<Product> {
    const now = new Date();
    const product: Product = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
    this.items.set(product.id, product);
    return product;
  }

  async update(id: string, data: UpdateProductInput): Promise<Product> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('not found');
    const updated: Product = { ...existing, ...data, updatedAt: new Date() };
    this.items.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  async adjustStock(id: string, delta: number): Promise<Product> {
    const existing = this.items.get(id);
    if (!existing) throw new Error('not found');
    const updated: Product = { ...existing, stock: existing.stock + delta, updatedAt: new Date() };
    this.items.set(id, updated);
    return updated;
  }

  reset(): void {
    this.items.clear();
  }
}
