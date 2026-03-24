const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');

// Initialize Razorpay SDK instance. Requires Account API Keys from the dashboard.
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET_HERE',
});

// Step 1: Tell Razorpay we intend to process money and get a secured Order ID back
const createRazorpayOrder = async (req, res) => {
  try {
    const { totalAmount } = req.body;
    
    // Razorpay operates in the smallest currency sub-unit (paise for INR)
    const options = {
      amount: totalAmount * 100, 
      currency: "INR",
      receipt: `receipt_${Math.floor(Math.random() * 10000)}`
    };

    const order = await razorpayInstance.orders.create(options);
    if (!order) return res.status(500).send("Some error occured");

    res.json(order);
  } catch (error) {
    res.status(500).send(error);
  }
};

const { sendOrderConfirmationEmail } = require('../utils/emailService');

// Step 3: Razorpay webhook confirms to our Server mathematically that the money exists
const verifyPaymentAndCreateOrder = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      customerEmail,
      shippingAddress,
      products,
      totalAmount
    } = req.body;

    // Verify cryptographic signature from Razorpay
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET_HERE')
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Payment is completely verified! We can securely release the product to the user
      const newOrder = await Order.create({
        customerName,
        customerEmail,
        shippingAddress,
        products,
        totalAmount,
        status: 'Processing'
      });

      // 🔥 AUTOMATION: Send the Order Confirmation Email Immediately
      await sendOrderConfirmationEmail(newOrder);

      res.json({ message: 'Payment verified and official Order inserted to DB', order: newOrder });
    } else {
      res.status(400).json({ message: 'Fake Payment Signature Detected! Transaction REJECTED.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRazorpayOrder, verifyPaymentAndCreateOrder };
