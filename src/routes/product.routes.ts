import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { ProductService } from '../services/product.service';
import type { ProductRepository } from '../domain/product';
import { validate } from '../middlewares/validate.middleware';
import {
  adjustStockSchema,
  createProductSchema,
  listQuerySchema,
  updateProductSchema,
} from '../schemas/product.schema';

/** Composición: aquí se inyecta la dependencia concreta. Cambiar de Prisma a otra cosa = cambiar una línea. */
export const buildProductRouter = (repo: ProductRepository): Router => {
  const router = Router();
  const controller = new ProductController(new ProductService(repo));

  router.get('/', validate(listQuerySchema, 'query'), controller.list);
  router.get('/:id', controller.getById);
  router.post('/', validate(createProductSchema), controller.create);
  router.patch('/:id', validate(updateProductSchema), controller.update);
  router.delete('/:id', controller.remove);
  router.post('/:id/stock', validate(adjustStockSchema), controller.adjustStock);

  return router;
};
