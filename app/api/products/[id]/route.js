import { NextResponse } from 'next/server';
import { verifyAdmin } from '../../../../src/middleware/authHelper';
import dbConnect from '../../../../src/lib/dbConnect';
import Product from '../../../../src/models/Product';

export async function PUT(req, { params }) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();
    const body = await req.json();

    const updatedProduct = await Product.findByIdAndUpdate(id, body, { new: true });
    if (!updatedProduct) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error('Product PUT Error:', error);
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    const { id } = await params;
    await dbConnect();

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Product deleted permanently from live database.' });
  } catch (error) {
    console.error('Product DELETE Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
