import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET_HERE',
});

export async function POST(req) {
  try {
    const { totalAmount } = await req.json();

    const options = {
      amount: totalAmount * 100, 
      currency: "INR",
      receipt: `receipt_${Math.floor(Math.random() * 10000)}`
    };

    const order = await razorpayInstance.orders.create(options);
    if (!order) {
      return NextResponse.json({ message: 'Razorpay order creation failed.' }, { status: 500 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Payment order creation Error:', error);
    return NextResponse.json({ message: error.message || error }, { status: 500 });
  }
}
