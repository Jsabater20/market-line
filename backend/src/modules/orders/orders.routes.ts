import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderParamsSchema,
  orderQuerySchema,
} from './orders.schemas';
import * as ordersController from './orders.controller';

const router = Router();

router.use(authenticate);

// ─── Customer ─────────────────────────────────────────────────────────────────
router.post('/', validate(createOrderSchema), ordersController.createOrder);
router.get('/my', validate(orderQuerySchema, 'query'), ordersController.getMyOrders);
router.get('/my/:id', validate(orderParamsSchema, 'params'), ordersController.getMyOrderById);

// ─── Admin ────────────────────────────────────────────────────────────────────
router.get('/', authorize('ADMIN', 'SUPER_ADMIN'), validate(orderQuerySchema, 'query'), ordersController.getAllOrders);
router.patch('/:id/status', authorize('ADMIN', 'SUPER_ADMIN'), validate(orderParamsSchema, 'params'), validate(updateOrderStatusSchema), ordersController.updateOrderStatus);

export default router;
