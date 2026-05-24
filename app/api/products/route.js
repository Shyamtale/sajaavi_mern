import { NextResponse } from 'next/server';
import { verifyAdmin } from '../../../src/middleware/authHelper';
import dbConnect from '../../../src/lib/dbConnect';
import Product from '../../../src/models/Product';
import { Redis } from '@upstash/redis';

const CACHE_KEY = 'products:all';
const CACHE_EXPIRY = 86400; // Cache for 24 hours

export async function GET() {
  try {
    // 1. Try to read products from Redis cache
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      try {
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        const cachedProducts = await redis.get(CACHE_KEY);
        if (cachedProducts) {
          const products = typeof cachedProducts === 'string' ? JSON.parse(cachedProducts) : cachedProducts;
          return NextResponse.json(products);
        }
      } catch (cacheError) {
        console.error('Redis products cache read error, falling back to MongoDB:', cacheError);
      }
    }

    // 2. Cache miss: Fetch from MongoDB
    await dbConnect();
    const products = await Product.find().sort({ rank: 1, createdAt: -1 });

    // 3. Write fetched products to Redis cache
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      try {
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        await redis.set(CACHE_KEY, JSON.stringify(products), { ex: CACHE_EXPIRY });
      } catch (cacheWriteError) {
        console.error('Redis products cache write error:', cacheWriteError);
      }
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error('Products GET Error:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Not authorized as an administrator.' }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();
    const newProduct = new Product(body);
    const savedProduct = await newProduct.save();

    // Invalidate Redis cache
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      try {
        const redis = new Redis({
          url: process.env.UPSTASH_REDIS_REST_URL,
          token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });
        await redis.del(CACHE_KEY);
      } catch (cacheDelError) {
        console.error('Redis products cache invalidation error:', cacheDelError);
      }
    }

    return NextResponse.json(savedProduct, { status: 201 });
  } catch (error) {
    console.error('Products POST Error:', error);
    return NextResponse.json({ message: error.message }, { status: 400 });
  }
}
