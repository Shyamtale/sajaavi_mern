import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '../../../../src/lib/dbConnect';
import Order from '../../../../src/models/Order';
import { sendOrderConfirmationEmail } from '../../../../src/utils/emailService';

export async function POST(req) {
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
    } = await req.json();

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'YOUR_SECRET_HERE')
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      await dbConnect();
      const newOrder = await Order.create({
        customerName,
        customerEmail,
        shippingAddress,
        products,
        totalAmount,
        status: 'Processing'
      });

      // Dispatch order confirmation email
      try {
        await sendOrderConfirmationEmail(newOrder);
      } catch (err) {
        console.error('Failed to dispatch confirmation email:', err);
      }

      return NextResponse.json({ message: 'Payment verified and official Order inserted to DB', order: newOrder });
    } else {
      return NextResponse.json({ message: 'Fake Payment Signature Detected! Transaction REJECTED.' }, { status: 400 });
    }
  } catch (error) {
    console.error('Payment verification Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
