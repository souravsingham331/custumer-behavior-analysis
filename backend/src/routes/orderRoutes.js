import express from 'express';
import { createOrder, getMyOrders, getAllOrders, getCustomerOrders } from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/customer/:id', protect, getCustomerOrders);
router.get('/', protect, adminOnly, getAllOrders);

export default router;
