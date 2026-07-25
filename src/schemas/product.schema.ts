import { z } from 'zod';

export const createProductSchema = z.object({
  sku: z.string().min(1).max(64).regex(/^[A-Z0-9-]+$/, 'SKU: solo mayúsculas, números y guiones'),
  name: z.string().min(1).max(255),
  description: z.string().max(2000).nullable().default(null),
  priceCents: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative().default(0),
});

export const updateProductSchema = createProductSchema.omit({ sku: true }).partial();

export const adjustStockSchema = z.object({
  delta: z.number().int(),
});

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateProductDto = z.infer<typeof createProductSchema>;
export type UpdateProductDto = z.infer<typeof updateProductSchema>;
