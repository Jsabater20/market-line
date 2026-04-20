import { Request, Response, NextFunction } from 'express';
import * as cartService from './cart.service';

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.getCart(req.user!.id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function addItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.addToCart(req.user!.id, req.body);
    res.status(201).json(cart);
  } catch (error) {
    next(error);
  }
}

export async function updateItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.updateCartItem(req.user!.id, req.params.variantId, req.body);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function removeItem(req: Request, res: Response, next: NextFunction) {
  try {
    const cart = await cartService.removeFromCart(req.user!.id, req.params.variantId);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function clearCart(req: Request, res: Response, next: NextFunction) {
  try {
    await cartService.clearCart(req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
