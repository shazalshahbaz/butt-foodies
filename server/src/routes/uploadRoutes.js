import { Router } from 'express';
import { uploadProductImages, deleteProductImage } from '../controllers/uploadController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadImagesMiddleware } from '../middleware/upload.js';

const router = Router();

router.post(
  '/images',
  protect,
  authorize('admin'),
  (req, res, next) => {
    uploadImagesMiddleware(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  },
  uploadProductImages
);

router.delete('/images', protect, authorize('admin'), deleteProductImage);

export default router;