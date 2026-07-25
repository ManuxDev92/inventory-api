import type { PrismaClient } from '@prisma/client';
import type {
  CreateProductInput,
  Product,
  ProductRepository,
  UpdateProductInput,
} from '../domain/product';

/** Implementación concreta con Prisma. Cumple el contrato ProductRepository. */
export class PrismaProductRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll({ limit, offset }: { limit: number; offset: number }): Promise<Product[]> {
    return this.prisma.product.findMany({
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Product | null> {
    return this.prisma.product.findUnique({ where: { id } });
  }

  async findBySku(sku: string): Promise<Product | null> {
    return this.prisma.product.findUnique({ where: { sku } });
  }

  async create(data: CreateProductInput): Promise<Product> {
    return this.prisma.product.create({ data });
  }

  async update(id: string, data: UpdateProductInput): Promise<Product> {
    return this.prisma.product.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({ where: { id } });
  }

  /** increment es atómico a nivel de base de datos: evita condiciones de carrera. */
  async adjustStock(id: string, delta: number): Promise<Product> {
    return this.prisma.product.update({
      where: { id },
      data: { stock: { increment: delta } },
    });
  }
}
