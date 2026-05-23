import { NextResponse } from 'next/server';
import { verifyAdmin } from '../../../src/middleware/authHelper';
import dbConnect from '../../../src/lib/dbConnect';
import Order from '../../../src/models/Order';
import Product from '../../../src/models/Product'; // Required to populate references correctly

export async function GET(req) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    await dbConnect();
    const orders = await Order.find().sort({ createdAt: -1 }).populate('products.productId');
    return NextResponse.json(orders);
  } catch (error) {
    console.error('Orders GET Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const newOrder = new Order(body);
    const savedOrder = await newOrder.save();
    return NextResponse.json(savedOrder, { status: 201 });
  } catch (error) {
    console.error('Orders POST Error:', error);
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
