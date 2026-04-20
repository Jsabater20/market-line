import { Request, Response, NextFunction } from 'express';
import * as reviewsService from './reviews.service';

export async function createReview(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await reviewsService.createReview(req.user!.id, req.body);
    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
}

export async function getProductReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reviewsService.getProductReviews(req.params.productId, req.query as any);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function updateReview(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await reviewsService.updateReview(req.user!.id, req.params.id, req.body);
    res.json(review);
  } catch (error) {
    next(error);
  }
}

export async function deleteReview(req: Request, res: Response, next: NextFunction) {
  try {
    await reviewsService.deleteReview(req.user!.id, req.params.id, req.user!.role);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
