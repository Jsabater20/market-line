import { Request, Response, NextFunction } from 'express';
import * as couponsService from './coupons.service';

export async function validateCoupon(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await couponsService.validateCoupon(req.user!.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const coupons = await couponsService.getAllCoupons();
    res.json(coupons);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const coupon = await couponsService.createCoupon(req.body);
    res.status(201).json(coupon);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const coupon = await couponsService.updateCoupon(req.params.id, req.body);
    res.json(coupon);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await couponsService.deleteCoupon(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
