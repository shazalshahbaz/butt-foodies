import { Router } from 'express';
import { body } from 'express-validator';
import {
  getProductReviews,
  createOrUpdateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/product/:productId', getProductReviews);
router.post(
  '/',
  protect,
  [
    body('product').isMongoId().withMessage('Valid product ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  validate,
  createOrUpdateReview
);
router.delete('/:id', protect, deleteReview);

export default router;