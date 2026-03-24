const express = require('express');
const router = express.Router();
const { getOrders, createOrder, updateOrderStatus, getUserOrders } = require('../controllers/orderController');

router.route('/')
  .get(getOrders)
  .post(createOrder);

router.route('/my-orders/:email')
  .get(getUserOrders);

router.route('/:id/status')
  .put(updateOrderStatus);

module.exports = router;
