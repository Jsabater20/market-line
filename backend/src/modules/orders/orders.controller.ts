import { Request, Response, NextFunction } from 'express';
import * as ordersService from './orders.service';

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await ordersService.createOrder(req.user!.id, req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

export async function getMyOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await ordersService.getUserOrders(req.user!.id, req.query as any);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getMyOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await ordersService.getOrderById(req.user!.id, req.params.id);
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function getAllOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await ordersService.getAllOrders(req.query as any);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const order = await ordersService.updateOrderStatus(req.params.id, req.body);
    res.json(order);
  } catch (error) {
    next(error);
  }
}
