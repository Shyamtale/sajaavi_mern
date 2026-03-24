const Order = require('../models/Order');
const { sendStatusUpdateEmail } = require('../utils/emailService');

const getOrders = async (req, res) => {
  try {
    // We populate the product logic to easily access names and images on the Dashboard
    const orders = await Order.find().sort({ createdAt: -1 }).populate('products.productId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // 🔥 AUTOMATION: Send Status Update Email (Shipped/Delivered)
    if (status === 'Shipped' || status === 'Delivered') {
      await sendStatusUpdateEmail(order);
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerEmail: req.params.email }).sort({ createdAt: -1 }).populate('products.productId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getOrders, createOrder, updateOrderStatus, getUserOrders };
