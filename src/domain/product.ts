export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  priceCents: number;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateProductInput = Partial<Omit<CreateProductInput, 'sku'>>;

/**
 * Puerto (interfaz) del repositorio.
 * El service depende de esta abstracción, no de Prisma.
 * Por eso los tests unitarios no necesitan base de datos.
 */
export interface ProductRepository {
  findAll(params: { limit: number; offset: number }): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  create(data: CreateProductInput): Promise<Product>;
  update(id: string, data: UpdateProductInput): Promise<Product>;
  delete(id: string): Promise<void>;
  adjustStock(id: string, delta: number): Promise<Product>;
}
