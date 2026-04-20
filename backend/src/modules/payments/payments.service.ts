import { MercadoPagoConfig, Preference } from 'mercadopago';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';
import type { CreatePaymentIntentInput } from './payments.schemas';

// ─── Clientes ─────────────────────────────────────────────────────────────────

function getMercadoPagoClient() {
  if (!env.MERCADOPAGO_ACCESS_TOKEN) {
    throw new AppError('MercadoPago is not configured', 503);
  }
  return new MercadoPagoConfig({ accessToken: env.MERCADOPAGO_ACCESS_TOKEN });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function getOrderOrFail(orderId: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId, status: 'PENDING' },
  });
  if (!order) throw new AppError('Order not found or already paid', 404);
  return order;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export async function createPaymentIntent(userId: string, input: CreatePaymentIntentInput) {
  const order = await getOrderOrFail(input.orderId, userId);

  // Evitar pagos duplicados
  const existing = await prisma.payment.findUnique({ where: { orderId: order.id } });
  if (existing && existing.status === 'COMPLETED') {
    throw new AppError('Order is already paid', 400);
  }

  return createMercadoPagoPreference(order, userId, existing?.id);
}

async function createMercadoPagoPreference(
  order: { id: string; total: unknown },
  userId: string,
  existingPaymentId?: string
) {
  const mp = getMercadoPagoClient();
  const preference = new Preference(mp);

  const response = await preference.create({
    body: {
      external_reference: order.id,
      back_urls: {
        success: `${env.FRONTEND_URL}/checkout/success`,
        failure: `${env.FRONTEND_URL}/checkout/failure`,
        pending: `${env.FRONTEND_URL}/checkout/pending`,
      },
      auto_return: 'approved',
      notification_url: `${env.FRONTEND_URL?.replace('3000', '4000')}/api/payments/webhook/mercadopago`,
      metadata: { orderId: order.id, userId },
      items: [
        {
          id: order.id,
          title: `Order #${order.id.slice(0, 8)}`,
          quantity: 1,
          unit_price: Number(order.total),
          currency_id: 'ARS',
        },
      ],
    },
  });

  await upsertPayment(existingPaymentId, {
    orderId: order.id,
    provider: 'MERCADOPAGO',
    providerPaymentId: response.id ?? undefined,
    amount: Number(order.total),
  });

  return {
    provider: 'MERCADOPAGO',
    preferenceId: response.id,
    initPoint: response.init_point,
  };
}

async function upsertPayment(
  existingId: string | undefined,
  data: { orderId: string; provider: 'MERCADOPAGO'; providerPaymentId?: string; amount: number }
) {
  if (existingId) {
    return prisma.payment.update({
      where: { id: existingId },
      data: { providerPaymentId: data.providerPaymentId, status: 'PENDING' },
    });
  }
  return prisma.payment.create({ data });
}

// ─── Webhooks ──────────────────────────────────────────────────────────────────

export async function handleMercadoPagoWebhook(body: Record<string, unknown>) {
  if (!env.MERCADOPAGO_ACCESS_TOKEN) throw new AppError('MercadoPago not configured', 503);

  if (body.type !== 'payment') return;

  const paymentId = String(body.data && (body.data as Record<string, unknown>).id);

  const mp = getMercadoPagoClient();
  const { Payment } = await import('mercadopago');
  const mpPayment = new Payment(mp);
  const paymentData = await mpPayment.get({ id: paymentId });

  const orderId = paymentData.external_reference;
  if (!orderId) return;

  if (paymentData.status === 'approved') {
    await confirmPayment(paymentId, orderId);
  }
}

async function confirmPayment(providerPaymentId: string, orderId: string) {
  await prisma.$transaction([
    prisma.payment.updateMany({
      where: { providerPaymentId },
      data: { status: 'COMPLETED' },
    }),
    prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID' },
    }),
  ]);
}

export async function getPaymentByOrder(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw new AppError('Order not found', 404);

  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment) throw new AppError('No payment found for this order', 404);

  return payment;
}
