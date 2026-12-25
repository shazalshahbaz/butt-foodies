import express from 'express';
import {
  getDashboardAnalytics,
  exportOrdersCsv,
} from '../controllers/analyticsController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardAnalytics);
router.get('/export', exportOrdersCsv);

export default router;