import { NextResponse } from 'next/server';
import { verifyAdmin } from '../../../../../src/middleware/authHelper';
import dbConnect from '../../../../../src/lib/dbConnect';
import Order from '../../../../../src/models/Order';
import { sendStatusUpdateEmail } from '../../../../../src/utils/emailService';

export async function PUT(req, { params }) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();
    const { status } = await req.json();

    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 });
    }

    // Trigger status update email
    if (status === 'Shipped' || status === 'Delivered') {
      try {
        await sendStatusUpdateEmail(order);
      } catch (err) {
        console.error('Failed to dispatch status email:', err);
      }
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Order status update Error:', error);
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
