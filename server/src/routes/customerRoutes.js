import { Router } from 'express';
import { getCustomers, getCustomerDetails } from '../controllers/customerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, authorize('admin'), getCustomers);
router.get('/:id', protect, authorize('admin'), getCustomerDetails);

export default router;