import { Request, Response, NextFunction } from 'express';
import { generateSignature } from './upload.service';

const UPLOAD_PRESET = 'market-line-products';

export function sign(req: Request, res: Response, next: NextFunction): void {
  try {
    const result = generateSignature(UPLOAD_PRESET);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
