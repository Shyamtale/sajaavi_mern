import Order from '../models/Order.js';
import Product from '../models/Product.js';
import sendEmail from '../utils/sendEmail.js';
import { orderConfirmationTemplate, orderStatusTemplate } from '../utils/emailTemplates.js';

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
    const { customerName, customerEmail, customerPhone, phone, shippingAddress, products, totalAmount } = req.body;
    const orderPhone = (customerPhone || phone || '').trim();

    if (!customerName || !customerEmail || !orderPhone || !shippingAddress || !products || !totalAmount) {
      return res.status(400).json({ error: 'Missing required order details, including contact phone number' });
    }

    const order = await Order.create({
      customerName,
      customerEmail,
      customerPhone: orderPhone,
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

    // Send order confirmation email asynchronously
    (async () => {
      try {
        const populatedOrder = await Order.findById(order._id).populate('products.productId');
        await sendEmail({
          to: customerEmail,
          subject: `Order Confirmed #${order._id} - Saajavii Store`,
          html: orderConfirmationTemplate(populatedOrder || order),
          text: `Thank you for your order #${order._id}! Total amount: ₹${totalAmount}.`,
        });
      } catch (emailErr) {
        console.error('Failed to send order confirmation email:', emailErr.message);
      }
    })();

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

    // Send order status update email asynchronously
    sendEmail({
      to: order.customerEmail,
      subject: `Order #${order._id} Status Update: ${status}`,
      html: orderStatusTemplate(order, status),
      text: `Your order #${order._id} status is now: ${status}.`,
    }).catch(err => console.error('Failed to send order status update email:', err.message));

    return res.json(order);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update order' });
  }
};
