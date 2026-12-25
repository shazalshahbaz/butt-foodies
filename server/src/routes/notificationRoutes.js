import { Router } from 'express';
import {
  getNotificationSettings,
  updateNotificationSettings,
  getNotificationHistory,
  retryFailedNotification,
} from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/settings', protect, authorize('admin'), getNotificationSettings);
router.patch('/settings', protect, authorize('admin'), updateNotificationSettings);
router.get('/history', protect, authorize('admin'), getNotificationHistory);
router.post('/:id/retry', protect, authorize('admin'), retryFailedNotification);

export default router;