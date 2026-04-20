import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createReviewSchema, updateReviewSchema, reviewParamsSchema, reviewQuerySchema } from './reviews.schemas';
import * as reviewsController from './reviews.controller';

const router = Router();

// Pública: ver reseñas de un producto
router.get('/product/:productId', validate(reviewQuerySchema, 'query'), reviewsController.getProductReviews);

// Autenticadas
router.post('/', authenticate, validate(createReviewSchema), reviewsController.createReview);
router.patch('/:id', authenticate, validate(reviewParamsSchema, 'params'), validate(updateReviewSchema), reviewsController.updateReview);
router.delete('/:id', authenticate, validate(reviewParamsSchema, 'params'), reviewsController.deleteReview);

export default router;
