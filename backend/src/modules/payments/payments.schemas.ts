import { z } from 'zod';

export const createPaymentIntentSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  provider: z.enum(['MERCADOPAGO']).default('MERCADOPAGO'),
});

export const paymentParamsSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
});

export type CreatePaymentIntentInput = z.infer<typeof createPaymentIntentSchema>;
