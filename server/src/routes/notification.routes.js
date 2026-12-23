import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  listNotificationsSchema,
  notificationIdParamSchema,
} from '../validators/notification.validator.js';
import {
  list,
  markAllRead,
  markRead,
  unreadCount,
} from '../controllers/notification.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listNotificationsSchema), list);
router.get('/unread-count', unreadCount);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', validate(notificationIdParamSchema), markRead);

export default router;
