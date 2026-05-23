import { NextResponse } from 'next/server';
import { verifyAdmin } from '../../../src/middleware/authHelper';
import dbConnect from '../../../src/lib/dbConnect';
import Product from '../../../src/models/Product';

export async function GET() {
  try {
    await dbConnect();
    const products = await Product.find().sort({ rank: 1, createdAt: -1 });
    return NextResponse.json(products);
  } catch (error) {
    console.error('Products GET Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const newProduct = new Product(body);
    const savedProduct = await newProduct.save();
    return NextResponse.json(savedProduct, { status: 201 });
  } catch (error) {
    console.error('Products POST Error:', error);
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
