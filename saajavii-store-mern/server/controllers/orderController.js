import Order from '../models/Order.js';
import Product from '../models/Product.js';

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('products.productId').sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customerEmail: req.user.email })
      .populate('products.productId')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch user orders' });
  }
};

export const createOrder = async (req, res) => {
  try {
    const { customerName, customerEmail, shippingAddress, products, totalAmount } = req.body;
    if (!customerName || !customerEmail || !shippingAddress || !products || !totalAmount) {
      return res.status(400).json({ error: 'Missing required order details' });
    }

    const order = await Order.create({
      customerName,
      customerEmail,
      shippingAddress,
      products,
      totalAmount,
    });

    // Decrease stock count for each product
    for (const item of products) {
      if (item.productId) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stockCount: -(item.quantity || 1) }
        });
      }
    }

    return res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    return res.status(500).json({ error: 'Failed to create order' });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update order' });
  }
};
