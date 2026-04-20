import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import * as uploadController from './upload.controller';

const router = Router();

// Solo admins pueden obtener una firma para subir imágenes
router.get('/sign', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), uploadController.sign);

export default router;
