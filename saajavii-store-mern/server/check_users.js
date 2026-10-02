import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const users = await User.find({}, {email: 1, password: 1, authProvider: 1, _id: 0});
  console.log(JSON.stringify(users, null, 2));
  process.exit(0);
});
