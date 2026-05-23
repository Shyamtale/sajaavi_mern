import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '../../../../src/lib/dbConnect';
import User from '../../../../src/models/User';

const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026', {
    expiresIn: '30d',
  });
};

export async function POST(req) {
  try {
    await dbConnect();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: 'Missing credentials.' }, { status: 400 });
    }

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      // Dynamic sync of admin flag based on email whitelist
      const isAdmin = adminEmails.includes(user.email.toLowerCase());
      if (user.isAdmin !== isAdmin) {
        user.isAdmin = isAdmin;
        await user.save();
      }

      const token = generateToken(user._id);
      const response = NextResponse.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        address: user.address,
        phone: user.phone,
        token
      });

      response.cookies.set('saajaviii_jwt', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
        path: '/',
      });

      return response;
    } else {
      return NextResponse.json({ message: 'Invalid Email or Password combination.' }, { status: 401 });
    }
  } catch (error) {
    console.error('Login Route Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
