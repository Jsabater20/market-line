import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createCouponSchema, updateCouponSchema, couponParamsSchema, validateCouponSchema } from './coupons.schemas';
import * as couponsController from './coupons.controller';

const router = Router();

router.use(authenticate);

// Customer: validar cupón antes del checkout
router.post('/validate', validate(validateCouponSchema), couponsController.validateCoupon);

// Admin
router.get('/', authorize('ADMIN', 'SUPER_ADMIN'), couponsController.getAll);
router.post('/', authorize('ADMIN', 'SUPER_ADMIN'), validate(createCouponSchema), couponsController.create);
router.patch('/:id', authorize('ADMIN', 'SUPER_ADMIN'), validate(couponParamsSchema, 'params'), validate(updateCouponSchema), couponsController.update);
router.delete('/:id', authorize('ADMIN', 'SUPER_ADMIN'), validate(couponParamsSchema, 'params'), couponsController.remove);

export default router;
