import jwt from 'jsonwebtoken';
import dbConnect from '../lib/dbConnect';
import User from '../models/User';
import { Redis } from '@upstash/redis';

export const verifyAuth = async (req) => {
  try {
    // 1. Get token from Cookie
    const cookieHeader = req.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map(c => {
        const parts = c.trim().split('=');
        return [parts[0], parts.slice(1).join('=')];
      })
    );
    
    let token = cookies['saajaviii_jwt'];

    // Fallback: Check Authorization Header (Bearer token)
    if (!token) {
      const authHeader = req.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }

    if (!token) {
      return null;
    }

    // Decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'saajaviii_secret_jwt_key_2026');

    // Check Redis blacklist
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      try {
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        const isBlacklisted = await redis.get(`blacklist:${token}`);
        if (isBlacklisted) {
          console.log('🚫 Token rejected: present in Redis blacklist.');
          return null;
        }
      } catch (redisError) {
        console.error('Redis blacklist check error, failing open:', redisError);
      }
    }

    await dbConnect();
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return null;
    }

    // Sync admin emails (same as in authMiddleware)
    const adminEmails = ['talekarshyam06@gmail.com', 'saajaviii.orders@gmail.com'];
    const isCurrentAdmin = adminEmails.includes(user.email.toLowerCase());
    if (user.isAdmin !== isCurrentAdmin) {
      user.isAdmin = isCurrentAdmin;
      await user.save();
    }

    return user;
  } catch (error) {
    console.error('Auth Helper Verification Error:', error);
    return null;
  }
};

export const verifyAdmin = async (req) => {
  const user = await verifyAuth(req);
  if (!user || !user.isAdmin) {
    return null;
  }
  return user;
};
