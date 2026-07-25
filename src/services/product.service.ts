import type {
  Product,
  ProductRepository,
  CreateProductInput,
  UpdateProductInput,
} from '../domain/product';
import { ConflictError, InsufficientStockError, NotFoundError, ValidationError } from '../domain/errors';

/**
 * Aquí vive la lógica de negocio.
 * REGLA DE ORO: este archivo nunca importa Express. Sin req, sin res.
 * Recibe datos, devuelve datos o lanza errores de dominio.
 */
export class ProductService {
  constructor(private readonly repo: ProductRepository) {}

  async list(limit = 20, offset = 0): Promise<Product[]> {
    return this.repo.findAll({ limit, offset });
  }

  async getById(id: string): Promise<Product> {
    const product = await this.repo.findById(id);
    if (!product) throw new NotFoundError('Producto', id);
    return product;
  }

  async create(input: CreateProductInput): Promise<Product> {
    const existing = await this.repo.findBySku(input.sku);
    if (existing) throw new ConflictError(`Ya existe un producto con SKU ${input.sku}`);
    return this.repo.create(input);
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    await this.getById(id); // lanza NotFound si no existe
    return this.repo.update(id, input);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.repo.delete(id);
  }

  /**
   * Ajusta stock. delta positivo = entrada, negativo = salida.
   * Valida que no quede negativo ANTES de tocar la base de datos.
   */
  async adjustStock(id: string, delta: number): Promise<Product> {
    if (!Number.isInteger(delta)) throw new ValidationError('delta debe ser un entero');
    if (delta === 0) throw new ValidationError('delta no puede ser 0');

    const product = await this.getById(id);
    const newStock = product.stock + delta;

    if (newStock < 0) {
      throw new InsufficientStockError(product.sku, Math.abs(delta), product.stock);
    }

    return this.repo.adjustStock(id, delta);
  }
}
