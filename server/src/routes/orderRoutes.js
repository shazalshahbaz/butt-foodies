import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  trackOrderByNumber,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Public Guest Checkout
router.post(
  '/',
  [
    body('items').isArray({ min: 1 }).withMessage('Cart items are required'),
    body('customerName').trim().notEmpty().withMessage('Full name is required'),
    body('customerPhone').trim().notEmpty().withMessage('Mobile number is required'),
    body('deliveryAddress.street').trim().notEmpty().withMessage('Delivery address is required'),
    body('deliveryAddress.city').trim().notEmpty().withMessage('City is required'),
    body('paymentMethod').optional().isIn(['COD', 'CARD', 'ONLINE']),
  ],
  validate,
  createOrder
);

// Public Guest Order Tracking
router.get('/track/:orderNumber', trackOrderByNumber);

// Admin-only order management
router.get('/', protect, authorize('admin'), getAllOrders);
router.patch('/:id/status', protect, authorize('admin'), updateOrderStatus);

export default router;