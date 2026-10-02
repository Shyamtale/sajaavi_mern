import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saajaviii';
const ADMIN_EMAIL = 'talekarshyam06@gmail.com';
const ADMIN_PASSWORD = 'Sow123@@'; // change if needed

const run = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const admin = await User.findOneAndUpdate(
      { email: ADMIN_EMAIL },
      {
        name: 'Admin User',
        email: ADMIN_EMAIL,
        password: hashed,
        authProvider: 'local',
        isAdmin: true,
      },
      { upsert: true, new: true }
    );
    console.log('Admin user upserted:', admin.email);
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin user:', err);
    process.exit(1);
  }
};

run();
