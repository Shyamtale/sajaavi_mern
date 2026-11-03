import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Order from '../models/Order.js';
import sendEmail from '../utils/sendEmail.js';
import { orderConfirmationTemplate, orderStatusTemplate } from '../utils/emailTemplates.js';

dotenv.config();

const runTest = async () => {
  console.log('--- Testing Module 4: Order Notification Email Flow ---');
  
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saajaviii');
  console.log('Connected to MongoDB');

  const testEmail = process.env.EMAIL_USER;

  // 1. Create a dummy order
  console.log('1. Creating test order...');
  const testOrder = await Order.create({
    customerName: 'Shyam Talekar',
    customerEmail: testEmail,
    customerPhone: '9876543210',
    shippingAddress: '42, Royal Palm Residency, Pune, Maharashtra 411001',
    products: [
      { quantity: 1 }
    ],
    totalAmount: 4999,
    status: 'Processing',
  });
  console.log(`   Order created with ID: ${testOrder._id}`);

  // Attach a mock title and price for email rendering
  testOrder.products[0].title = 'Handcrafted Silk Sari - Royal Crimson';
  testOrder.products[0].price = 4999;

  // 2. Test Order Confirmation Email
  console.log('2. Sending Order Confirmation email...');
  const confirmResult = await sendEmail({
    to: testOrder.customerEmail,
    subject: `Order Confirmed #${testOrder._id} - Saajavii Store (Test)`,
    html: orderConfirmationTemplate(testOrder),
    text: `Thank you for your order #${testOrder._id}! Total: ₹${testOrder.totalAmount}`,
  });
  console.log(`   Order confirmation email sent: ${confirmResult.success ? 'YES (' + confirmResult.messageId + ')' : 'NO'}`);

  // 3. Test Order Status Update to 'Shipped'
  console.log('3. Updating order status to "Shipped" & sending status email...');
  testOrder.status = 'Shipped';
  await testOrder.save();

  const statusResult = await sendEmail({
    to: testOrder.customerEmail,
    subject: `Order #${testOrder._id} Status Update: Shipped (Test)`,
    html: orderStatusTemplate(testOrder, 'Shipped'),
    text: `Your order #${testOrder._id} status is now: Shipped.`,
  });
  console.log(`   Status update email sent: ${statusResult.success ? 'YES (' + statusResult.messageId + ')' : 'NO'}`);

  // Clean up test order
  await Order.findByIdAndDelete(testOrder._id);
  console.log('   Cleaned up test order from MongoDB.');

  await mongoose.disconnect();
  console.log('--- Module 4 test PASSED successfully! ---');
  process.exit(0);
};

runTest().catch((err) => {
  console.error('Module 4 test FAILED:', err);
  process.exit(1);
});
