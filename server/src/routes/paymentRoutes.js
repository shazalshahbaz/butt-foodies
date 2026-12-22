import { Router } from 'express';
import { body } from 'express-validator';
import { getAllPayments, updatePaymentStatus } from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', protect, authorize('admin'), getAllPayments);
router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  [body('status').isIn(['Pending', 'Paid', 'Failed', 'Refunded'])],
  validate,
  updatePaymentStatus
);

export default router;