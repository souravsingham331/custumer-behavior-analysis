import express from 'express';
import { getCustomerAnalytics, getAllCustomers } from '../controllers/customerController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.get('/my-analytics', protect, getCustomerAnalytics);
router.get('/:id/analytics', protect, getCustomerAnalytics);
router.get('/', protect, adminOnly, getAllCustomers);

export default router;
