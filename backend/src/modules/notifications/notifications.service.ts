import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { NotificationQuery } from './notifications.schemas';

type NotificationType = 'ORDER_PLACED' | 'ORDER_SHIPPED' | 'ORDER_DELIVERED' | 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED' | 'REVIEW_RECEIVED' | 'COUPON_ISSUED' | 'GENERAL';

export async function getNotifications(userId: string, query: NotificationQuery) {
  const { page, limit, unreadOnly } = query;
  const skip = (page - 1) * limit;

  const where = { userId, ...(unreadOnly && { isRead: false }) };

  const [notifications, total, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return {
    data: notifications,
    unreadCount,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  };
}

export async function markAsRead(userId: string, notificationId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });

  if (!notification) throw new AppError('Notification not found', 404);

  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
}

export async function markAllAsRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}

export async function deleteNotification(userId: string, notificationId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
  });
  if (!notification) throw new AppError('Notification not found', 404);

  await prisma.notification.delete({ where: { id: notificationId } });
}

// Utilidad para crear notificaciones desde otros módulos
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  payload?: Record<string, unknown>
) {
  return prisma.notification.create({
    data: { userId, type, title, body, payload: payload as Prisma.InputJsonValue | undefined },
  });
}
