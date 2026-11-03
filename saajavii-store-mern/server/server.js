import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import { seedProductsData } from './seed_products.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

dotenv.config();

// Connect to MongoDB and auto-seed if needed
connectDB().then(async () => {
  try {
    // 1. Auto-seed catalog if empty or outdated (< 40 products)
    await seedProductsData(false);

    // 2. Ensure default admin user exists
    const ADMIN_EMAIL = 'talekarshyam06@gmail.com';
    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
    if (!existingAdmin) {
      const hashed = await bcrypt.hash('Fow123@@', 10);
      await User.create({
        name: 'Admin User',
        email: ADMIN_EMAIL,
        password: hashed,
        authProvider: 'local',
        isAdmin: true,
      });
      console.log('👑 Admin user initialized for production:', ADMIN_EMAIL);
    }
  } catch (err) {
    console.error('Initial database setup error:', err.message);
  }
});

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://127.0.0.1:5173', 
    'http://localhost:3000',
    'https://sajaavi-mern.vercel.app',
    process.env.CLIENT_URL
  ].filter(Boolean),
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Route Mounting
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/upload', uploadRoutes);

// Direct trigger to force seed all 40 products
app.get('/api/seed-products', async (req, res) => {
  try {
    const result = await seedProductsData(true);
    res.json({ success: true, message: 'Products seeded successfully in production!', result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Saajaviii Store MERN Backend is running', version: '1.2.0' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Saajavii Store MERN Express Server running on port ${PORT}`);
});
