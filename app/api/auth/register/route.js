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
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'Missing credentials.' }, { status: 400 });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return NextResponse.json({ message: 'Email address already bound to an active Identity.' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const isAdmin = adminEmails.includes(email.toLowerCase());

    const user = await User.create({ name, email, password: hashedPassword, isAdmin });

    if (user) {
      const token = generateToken(user._id);
      const response = NextResponse.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        address: user.address,
        phone: user.phone,
        token
      }, { status: 201 });

      response.cookies.set('saajaviii_jwt', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
        path: '/',
      });

      return response;
    } else {
      return NextResponse.json({ message: 'Invalid payload rejection.' }, { status: 400 });
    }
  } catch (error) {
    console.error('Register Route Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
