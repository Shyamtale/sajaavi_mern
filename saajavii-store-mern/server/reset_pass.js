import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const hashedPassword = await bcrypt.hash('password123', 10);
  await User.updateOne(
    { email: 'talekarshyam06@gmail.com' },
    { $set: { password: hashedPassword } }
  );
  console.log('Password reset successfully to password123');
  process.exit(0);
});
