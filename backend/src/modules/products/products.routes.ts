import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import {
  createProductSchema,
  updateProductSchema,
  productParamsSchema,
  productQuerySchema,
  updateVariantSchema,
  variantParamsSchema,
  createVariantSchema,
} from './products.schemas';
import * as productsController from './products.controller';

const router = Router();

// Públicas
router.get('/', validate(productQuerySchema, 'query'), productsController.getAll);
router.get('/featured', productsController.getFeatured);
router.get('/:slug', productsController.getBySlug);

// Solo ADMIN
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(createProductSchema), productsController.create);
router.patch('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(productParamsSchema, 'params'), validate(updateProductSchema), productsController.update);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(productParamsSchema, 'params'), productsController.remove);
router.patch('/:id/variants/:variantId', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(variantParamsSchema, 'params'), validate(updateVariantSchema), productsController.updateVariant);
router.delete('/:id/variants/:variantId', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(variantParamsSchema, 'params'), productsController.removeVariant);
router.post('/:id/variants', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(productParamsSchema, 'params'), validate(createVariantSchema), productsController.addVariant);

export default router;
