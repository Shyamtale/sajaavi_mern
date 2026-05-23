import { NextResponse } from 'next/server';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import dbConnect from '../../../../src/lib/dbConnect';
import User from '../../../../src/models/User';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026', {
    expiresIn: '30d',
  });
};

export async function POST(req) {
  try {
    await dbConnect();
    const { token } = await req.json();

    if (!token) {
      return NextResponse.json({ message: 'Google ID token is required.' }, { status: 400 });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.error('GOOGLE_CLIENT_ID is not set in environment variables');
      return NextResponse.json({ message: 'Google Authentication is currently misconfigured on the server.' }, { status: 500 });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: clientId,
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email) {
      return NextResponse.json({ message: 'Invalid token payload.' }, { status: 400 });
    }

    const { email, name, sub: googleId } = payload;
    const isAdmin = adminEmails.includes(email.toLowerCase());

    let user = await User.findOne({ email });

    if (user) {
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        user.authProvider = 'google';
        modified = true;
      }
      if (user.isAdmin !== isAdmin) {
        user.isAdmin = isAdmin;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    } else {
      user = await User.create({
        name,
        email,
        googleId,
        authProvider: 'google',
        isAdmin,
      });
    }

    const localToken = generateToken(user._id);
    const response = NextResponse.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      address: user.address,
      phone: user.phone,
      token: localToken,
    });

    response.cookies.set('saajaviii_jwt', localToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Google Auth Route Error:', error);
    return NextResponse.json({ message: 'Google Authentication failed: ' + error.message }, { status: 400 });
  }
}
