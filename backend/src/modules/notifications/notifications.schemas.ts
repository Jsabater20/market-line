import { z } from 'zod';

export const notificationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
  unreadOnly: z.coerce.boolean().default(false),
});

export const notificationParamsSchema = z.object({
  id: z.string().uuid('Invalid notification ID'),
});

export type NotificationQuery = z.infer<typeof notificationQuerySchema>;
