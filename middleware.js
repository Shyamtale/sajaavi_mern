import { NextResponse } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Initialize Upstash Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// Auth & Payment Limiter: Max 5 requests per 60 seconds
const authPaymentLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '60 s'),
  analytics: true,
  prefix: '@upstash/ratelimit/auth_payment',
});

// Upload Limiter: Max 3 file uploads per 60 seconds
const uploadLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '60 s'),
  analytics: true,
  prefix: '@upstash/ratelimit/upload',
});

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Extract user IP address (Vercel sets headers representing client IP)
  const ip = request.ip || request.headers.get('x-forwarded-for') || '127.0.0.1';

  try {
    // 1. Rate limit Authentication & Payment endpoints
    if (
      pathname.startsWith('/api/auth/login') ||
      pathname.startsWith('/api/auth/register') ||
      pathname.startsWith('/api/auth/google-login') ||
      pathname.startsWith('/api/payments/')
    ) {
      const { success, limit, reset, remaining } = await authPaymentLimit.limit(ip);

      if (!success) {
        return NextResponse.json(
          { message: 'Too many requests. Please try again in a minute.' },
          {
            status: 429,
            headers: {
              'X-RateLimit-Limit': limit.toString(),
              'X-RateLimit-Remaining': remaining.toString(),
              'X-RateLimit-Reset': reset.toString(),
            },
          }
        );
      }
    }

    // 2. Rate limit file Upload endpoints
    if (pathname.startsWith('/api/upload')) {
      const { success, limit, reset, remaining } = await uploadLimit.limit(ip);

      if (!success) {
        return NextResponse.json(
          { message: 'Upload limit exceeded. Please try again in a minute.' },
          {
            status: 429,
            headers: {
              'X-RateLimit-Limit': limit.toString(),
              'X-RateLimit-Remaining': remaining.toString(),
              'X-RateLimit-Reset': reset.toString(),
            },
          }
        );
      }
    }
  } catch (error) {
    // Fail-open: if Redis is down or experiences connectivity errors,
    // we log the error but allow requests through so the application remains functional.
    console.error('Rate limiting middleware error:', error);
  }

  return NextResponse.next();
}

// Next.js configuration to run middleware only on sensitive API routes
export const config = {
  matcher: [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/google-login',
    '/api/payments/:path*',
    '/api/upload',
  ],
};
