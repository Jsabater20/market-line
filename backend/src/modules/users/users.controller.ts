import { Request, Response, NextFunction } from 'express';
import * as usersService from './users.service';
import type { UpdateProfileInput, CreateAddressInput, UpdateAddressInput } from './users.schemas';

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.getProfile(req.user!.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const input: UpdateProfileInput = req.body;
    const profile = await usersService.updateProfile(req.user!.id, input);
    res.json(profile);
  } catch (error) {
    next(error);
  }
}

export async function getAddresses(req: Request, res: Response, next: NextFunction) {
  try {
    const addresses = await usersService.getAddresses(req.user!.id);
    res.json(addresses);
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const input: CreateAddressInput = req.body;
    const address = await usersService.createAddress(req.user!.id, input);
    res.status(201).json(address);
  } catch (error) {
    next(error);
  }
}

export async function updateAddress(req: Request, res: Response, next: NextFunction) {
  try {
    const input: UpdateAddressInput = req.body;
    const address = await usersService.updateAddress(req.user!.id, req.params.addressId, input);
    res.json(address);
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req: Request, res: Response, next: NextFunction) {
  try {
    await usersService.deleteAddress(req.user!.id, req.params.addressId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
