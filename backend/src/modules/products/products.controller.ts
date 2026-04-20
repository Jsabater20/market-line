import { Request, Response, NextFunction } from 'express';
import * as productsService from './products.service';

export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productsService.getProducts(req.query as any);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getFeatured(req: Request, res: Response, next: NextFunction) {
  try {
    const products = await productsService.getFeaturedProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function getBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productsService.getProductBySlug(req.params.slug);
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productsService.createProduct(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productsService.updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await productsService.deleteProduct(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function updateVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const variant = await productsService.updateVariant(req.params.id, req.params.variantId, req.body);
    res.json(variant);
  } catch (error) {
    next(error);
  }
}

export async function removeVariant(req: Request, res: Response, next: NextFunction) {
  try {
    await productsService.deleteVariant(req.params.id, req.params.variantId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function addVariant(req: Request, res: Response, next: NextFunction) {
  try {
    const variant = await productsService.addVariant(req.params.id, req.body);
    res.status(201).json(variant);
  } catch (error) {
    next(error);
  }
}
