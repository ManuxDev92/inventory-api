import type { NextFunction, Request, Response } from 'express';
import type { ProductService } from '../services/product.service';

/**
 * El controller solo traduce HTTP <-> dominio.
 * Nada de lógica de negocio aquí: si aparece un `if` con reglas, va al service.
 */
export class ProductController {
  constructor(private readonly service: ProductService) {}

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, offset } = req.query as unknown as { limit: number; offset: number };
      const products = await this.service.list(limit, offset);
      res.json({ data: products, pagination: { limit, offset, count: products.length } });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.service.getById(req.params.id as string);
      res.json({ data: product });
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.service.create(req.body);
      res.status(201).json({ data: product });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const product = await this.service.update(req.params.id as string, req.body);
      res.json({ data: product });
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.service.remove(req.params.id as string);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  adjustStock = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { delta } = req.body as { delta: number };
      const product = await this.service.adjustStock(req.params.id as string, delta);
      res.json({ data: product });
    } catch (err) {
      next(err);
    }
  };
}
