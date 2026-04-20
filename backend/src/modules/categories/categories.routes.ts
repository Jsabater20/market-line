import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createCategorySchema, updateCategorySchema, categoryParamsSchema } from './categories.schemas';
import * as categoriesController from './categories.controller';

const router = Router();

// Públicas
router.get('/', categoriesController.getAll);
router.get('/:slug', categoriesController.getBySlug);

// Solo ADMIN
router.post('/', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(createCategorySchema), categoriesController.create);
router.patch('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(categoryParamsSchema, 'params'), validate(updateCategorySchema), categoriesController.update);
router.delete('/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), validate(categoryParamsSchema, 'params'), categoriesController.remove);

export default router;
