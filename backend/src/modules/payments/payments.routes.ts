import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { webhookLimiter } from '../../middleware/rateLimiter';
import { createPaymentIntentSchema, paymentParamsSchema } from './payments.schemas';
import * as paymentsController from './payments.controller';

const router = Router();

// ─── Webhooks (sin autenticación) ─────────────────────────────────────────────
router.post(
  '/webhook/mercadopago',
  webhookLimiter,
  paymentsController.mercadoPagoWebhook
);

// ─── Rutas autenticadas ───────────────────────────────────────────────────────
router.use(authenticate);

router.post('/intent', validate(createPaymentIntentSchema), paymentsController.createIntent);
router.get('/:orderId', validate(paymentParamsSchema, 'params'), paymentsController.getPayment);

export default router;
