import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { Redis } from '@upstash/redis';

export async function POST(req) {
  try {
    // Extract token from incoming request cookies
    const cookieHeader = req.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map(c => {
        const parts = c.trim().split('=');
        return [parts[0], parts.slice(1).join('=')];
      })
    );
    
    const token = cookies['saajaviii_jwt'];

    // If token exists and Upstash Redis is configured, add token to blacklist
    if (token && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026');
        const currentTime = Math.floor(Date.now() / 1000);
        const secondsRemaining = decoded.exp - currentTime;

        if (secondsRemaining > 0) {
          const redis = new Redis({
            url: process.env.UPSTASH_REDIS_REST_URL,
            token: process.env.UPSTASH_REDIS_REST_TOKEN,
          });
          // Store token in blacklist with expiration set to remaining lifetime of the token
          await redis.set(`blacklist:${token}`, 'true', { ex: secondsRemaining });
        }
      } catch (err) {
        console.error('Error blacklisting token on logout:', err);
      }
    }
  } catch (error) {
    console.error('Logout API Route Error:', error);
  }

  const response = NextResponse.json({ message: 'Logged out successfully.' });
  
  response.cookies.set('saajaviii_jwt', '', {
    httpOnly: true,
    expires: new Date(0),
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  
  return response;
}
