import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  listMessagesSchema,
  messageIdParamSchema,
  updateMessageSchema,
} from '../validators/message.validator.js';
import {
  deleteMessage,
  editMessage,
  listMessages,
} from '../controllers/chat.controller.js';

export const teamMessagesRouter = Router();
teamMessagesRouter.get(
  '/:teamId/messages',
  requireAuth,
  validate(listMessagesSchema),
  listMessages
);

const router = Router();
router.use(requireAuth);
router.patch('/:id', validate(updateMessageSchema), editMessage);
router.delete('/:id', validate(messageIdParamSchema), deleteMessage);

export default router;
