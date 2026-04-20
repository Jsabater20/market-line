import { Router } from 'express';
import { validate } from '../../middleware/validate';
import { chatMessageSchema } from './chat.schemas';
import * as chatController from './chat.controller';

const router = Router();

router.post('/message', validate(chatMessageSchema), chatController.chat);

export default router;
