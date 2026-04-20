import { Request, Response, NextFunction } from 'express';
import * as paymentsService from './payments.service';

export async function createIntent(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await paymentsService.createPaymentIntent(req.user!.id, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const payment = await paymentsService.getPaymentByOrder(req.user!.id, req.params.orderId);
    res.json(payment);
  } catch (error) {
    next(error);
  }
}

export async function mercadoPagoWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    await paymentsService.handleMercadoPagoWebhook(req.body);
    res.json({ received: true });
  } catch (error) {
    next(error);
  }
}
