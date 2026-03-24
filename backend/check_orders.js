const mongoose = require('mongoose');
require('dotenv').config();
const Order = require('./models/Order');

async function checkOrders() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saajaviii');
  const orders = await Order.find().sort({ updatedAt: -1 }).limit(5);
  console.log('--- ORDER DIAGNOSTIC START ---');
  orders.forEach(o => {
    console.log(`ORDER_ID: ${o._id}`);
    console.log(`CUSTOMER: ${o.customerEmail}`);
    console.log(`STATUS: ${o.status}`);
    console.log(`UPDATED_AT: ${o.updatedAt}`);
    console.log('---------------------------');
  });
  console.log('--- ORDER DIAGNOSTIC END ---');
  process.exit();
}

checkOrders();
