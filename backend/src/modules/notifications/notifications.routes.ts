import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { validate } from '../../middleware/validate';
import { notificationQuerySchema, notificationParamsSchema } from './notifications.schemas';
import * as notificationsController from './notifications.controller';

const router = Router();

router.use(authenticate);

router.get('/', validate(notificationQuerySchema, 'query'), notificationsController.getNotifications);
router.patch('/read-all', notificationsController.markAllAsRead);
router.patch('/:id/read', validate(notificationParamsSchema, 'params'), notificationsController.markAsRead);
router.delete('/:id', validate(notificationParamsSchema, 'params'), notificationsController.deleteNotification);

export default router;
