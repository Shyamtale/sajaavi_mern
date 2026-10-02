import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import * as orderController from '../controllers/orderController.js';

const router = express.Router();

router.post('/', orderController.createOrder);

router.use(protect);

router.get('/my-orders', orderController.getMyOrders);

router.use(adminOnly);

router.get('/', orderController.getAllOrders);
router.put('/:id', orderController.updateOrderStatus);

export default router;
