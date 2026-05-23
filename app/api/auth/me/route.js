import { NextResponse } from 'next/server';
import { verifyAuth } from '../../../../src/middleware/authHelper';

export async function GET(req) {
  try {
    const user = await verifyAuth(req);
    if (!user) {
      return NextResponse.json({ message: 'Not authorized, cryptographic token signature failed.' }, { status: 401 });
    }
    return NextResponse.json(user);
  } catch (error) {
    console.error('Me Route Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
