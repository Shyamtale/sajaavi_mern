import { NextResponse } from 'next/server';
import { verifyAuth } from '../../../../src/middleware/authHelper';
import dbConnect from '../../../../src/lib/dbConnect';
import User from '../../../../src/models/User';

const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];

export async function PUT(req) {
  try {
    const authenticatedUser = await verifyAuth(req);
    if (!authenticatedUser) {
      return NextResponse.json({ message: 'Not authorized, cryptographic token signature failed.' }, { status: 401 });
    }

    await dbConnect();
    const { name, address, phone } = await req.json();

    const user = await User.findById(authenticatedUser._id);
    if (user) {
      user.name = name || user.name;
      user.address = address || user.address;
      user.phone = phone || user.phone;

      const isAdmin = adminEmails.includes(user.email.toLowerCase());
      if (user.isAdmin !== isAdmin) {
        user.isAdmin = isAdmin;
      }

      const updatedUser = await user.save();
      return NextResponse.json({
        _id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        isAdmin: updatedUser.isAdmin,
        address: updatedUser.address,
        phone: updatedUser.phone
      });
    } else {
      return NextResponse.json({ message: 'User identity locked or missing.' }, { status: 404 });
    }
  } catch (error) {
    console.error('Profile Route Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
