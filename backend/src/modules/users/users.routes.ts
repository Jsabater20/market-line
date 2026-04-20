import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import {
  updateProfileSchema,
  createAddressSchema,
  updateAddressSchema,
  addressParamsSchema,
} from './users.schemas';
import * as usersController from './users.controller';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// ─── Profile ──────────────────────────────────────────────────────────────────
router.get('/me', usersController.getProfile);
router.patch('/me', validate(updateProfileSchema), usersController.updateProfile);

// ─── Addresses ────────────────────────────────────────────────────────────────
router.get('/me/addresses', usersController.getAddresses);
router.post('/me/addresses', validate(createAddressSchema), usersController.createAddress);
router.patch(
  '/me/addresses/:addressId',
  validate(addressParamsSchema, 'params'),
  validate(updateAddressSchema),
  usersController.updateAddress
);
router.delete(
  '/me/addresses/:addressId',
  validate(addressParamsSchema, 'params'),
  usersController.deleteAddress
);

// ─── Admin: listar todos los usuarios ────────────────────────────────────────
router.get('/', authorize('ADMIN', 'SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const { prisma } = await import('../../config/prisma');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        profile: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

export default router;
