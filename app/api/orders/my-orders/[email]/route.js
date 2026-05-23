import { NextResponse } from 'next/server';
import dbConnect from '../../../../../src/lib/dbConnect';
import Order from '../../../../../src/models/Order';
import Product from '../../../../../src/models/Product';

export async function GET(req, { params }) {
  try {
    const { email } = await params;
    await dbConnect();
    const orders = await Order.find({ customerEmail: email }).sort({ createdAt: -1 }).populate('products.productId');
    return NextResponse.json(orders);
  } catch (error) {
    console.error('My-orders GET Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
