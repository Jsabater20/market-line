import { Application } from 'express';
import authRouter from '../modules/auth/auth.routes';
import usersRouter from '../modules/users/users.routes';
import categoriesRouter from '../modules/categories/categories.routes';
import productsRouter from '../modules/products/products.routes';
import cartRouter from '../modules/cart/cart.routes';
import ordersRouter from '../modules/orders/orders.routes';
import paymentsRouter from '../modules/payments/payments.routes';
import reviewsRouter from '../modules/reviews/reviews.routes';
import couponsRouter from '../modules/coupons/coupons.routes';
import notificationsRouter from '../modules/notifications/notifications.routes';
import adminRouter from '../modules/admin/admin.routes';
import chatRouter from '../modules/chat/chat.routes';
import uploadRouter from '../modules/upload/upload.routes';

export function registerRoutes(app: Application): void {
  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/categories', categoriesRouter);
  app.use('/api/products', productsRouter);
  app.use('/api/cart', cartRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/reviews', reviewsRouter);
  app.use('/api/coupons', couponsRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api/upload', uploadRouter);
}
