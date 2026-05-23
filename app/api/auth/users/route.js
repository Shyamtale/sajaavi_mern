import { NextResponse } from 'next/server';
import { verifyAdmin } from '../../../../src/middleware/authHelper';
import User from '../../../../src/models/User';
import dbConnect from '../../../../src/lib/dbConnect';

export async function GET(req) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }
    await dbConnect();
    const users = await User.find({}).sort({ createdAt: -1 });
    return NextResponse.json(users);
  } catch (error) {
    console.error('Users Route Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
