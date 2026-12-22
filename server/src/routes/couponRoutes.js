import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCoupons,
  validateCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/validate',
  [
    body('code').trim().notEmpty().withMessage('Coupon code is required'),
    body('subtotal').isFloat({ min: 0 }).withMessage('Valid subtotal is required'),
  ],
  validate,
  validateCoupon
);

router.get('/', protect, authorize('admin'), getCoupons);
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('code').trim().notEmpty(),
    body('discountType').isIn(['percent', 'fixed']),
    body('discountValue').isFloat({ min: 1 }),
    body('expiryDate').isISO8601(),
  ],
  validate,
  createCoupon
);
router.patch('/:id', protect, authorize('admin'), updateCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

export default router;