import { Router } from 'express';
import { body } from 'express-validator';
import {
  listPaymentMethods,
  initiatePayment,
  handlePaymentWebhook,
  getAllPayments,
  updatePaymentStatus,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Public safe endpoints
router.get('/methods', listPaymentMethods);
router.post(
  '/initiate',
  [
    body('orderNumber').trim().notEmpty(),
    body('provider').isIn(['COD', 'JAZZCASH', 'EASYPAISA', 'CARD']),
  ],
  validate,
  initiatePayment
);
router.post('/webhook/:provider', handlePaymentWebhook);

// Admin endpoints
router.get('/', protect, authorize('admin'), getAllPayments);
router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  [body('status').isIn(['Pending Payment', 'Paid', 'Payment Failed', 'Cancelled', 'Refunded'])],
  validate,
  updatePaymentStatus
);

export default router;