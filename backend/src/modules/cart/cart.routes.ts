import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { addToCartSchema, updateCartItemSchema, cartItemParamsSchema } from './cart.schemas';
import * as cartController from './cart.controller';

const router = Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/', validate(addToCartSchema), cartController.addItem);
router.patch('/:variantId', validate(cartItemParamsSchema, 'params'), validate(updateCartItemSchema), cartController.updateItem);
router.delete('/:variantId', validate(cartItemParamsSchema, 'params'), cartController.removeItem);
router.delete('/', cartController.clearCart);

export default router;
