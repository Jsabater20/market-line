import { Request, Response, NextFunction } from 'express';
import * as notificationsService from './notifications.service';

export async function getNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await notificationsService.getNotifications(req.user!.id, req.query as any);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function markAsRead(req: Request, res: Response, next: NextFunction) {
  try {
    const notification = await notificationsService.markAsRead(req.user!.id, req.params.id);
    res.json(notification);
  } catch (error) {
    next(error);
  }
}

export async function markAllAsRead(req: Request, res: Response, next: NextFunction) {
  try {
    await notificationsService.markAllAsRead(req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function deleteNotification(req: Request, res: Response, next: NextFunction) {
  try {
    await notificationsService.deleteNotification(req.user!.id, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
