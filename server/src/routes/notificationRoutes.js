import { Router } from 'express';
import { body } from 'express-validator';
import {
  getMyNotifications,
  markAsRead,
  createNotification,
} from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/my', protect, getMyNotifications);
router.patch('/:id/read', protect, markAsRead);
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('customer').isMongoId(),
    body('message').trim().notEmpty(),
  ],
  validate,
  createNotification
);

export default router;