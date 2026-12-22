import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderByNumber,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  protect,
  [
    body('items').isArray({ min: 1 }).withMessage('Items array is required'),
    body('deliveryAddress.street').trim().notEmpty().withMessage('Street address is required'),
    body('deliveryAddress.city').trim().notEmpty().withMessage('City is required'),
    body('customerPhone').trim().notEmpty().withMessage('Phone is required'),
    body('paymentMethod').optional().isIn(['COD', 'CARD', 'ONLINE']),
  ],
  validate,
  createOrder
);

router.get('/my', protect, getMyOrders);
router.get('/track/:orderNumber', protect, getOrderByNumber);

router.get('/', protect, authorize('admin'), getAllOrders);
router.patch('/:id/status', protect, authorize('admin'), updateOrderStatus);

export default router;