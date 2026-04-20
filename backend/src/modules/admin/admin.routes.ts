import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { getDashboardStats } from './admin.service';
import { getAllOrders, updateOrderStatus } from '../orders/orders.controller';
import { orderQuerySchema, updateOrderStatusSchema, orderParamsSchema } from '../orders/orders.schemas';

const router = Router();

router.use(authenticate, authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/dashboard', async (_req, res, next) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

router.get('/orders', validate(orderQuerySchema, 'query'), getAllOrders);
router.patch('/orders/:id/status', validate(orderParamsSchema, 'params'), validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
