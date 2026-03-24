const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyPaymentAndCreateOrder } = require('../controllers/paymentController');

// Endpoint hit right when user opens the payment modal on frontend
router.post('/create-order', createRazorpayOrder);

// Endpoint hit invisibly in background instantly after the payment successfully clears
router.post('/verify', verifyPaymentAndCreateOrder);

module.exports = router;
