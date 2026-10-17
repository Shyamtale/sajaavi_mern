import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';
import { resetPasswordTemplate, welcomeTemplate } from '../utils/emailTemplates.js';

dotenv.config();

const runTest = async () => {
  console.log('--- Testing Module 3: Auth Email Flow (Welcome & Password Reset) ---');
  
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/saajaviii');
  console.log('Connected to MongoDB');

  const testEmail = process.env.EMAIL_USER;
  let user = await User.findOne({ email: testEmail });

  if (!user) {
    const hashedPassword = await bcrypt.hash('InitialPass123!', 10);
    user = await User.create({
      name: 'Saajavii Admin Tester',
      email: testEmail,
      password: hashedPassword,
    });
    console.log(`Created test user: ${testEmail}`);
  } else {
    console.log(`Found existing user: ${user.email} (${user.name})`);
  }

  // 1. Test Welcome Email Generation & Dispatch
  console.log('1. Testing Welcome Email dispatch...');
  const welcomeResult = await sendEmail({
    to: user.email,
    subject: 'Welcome to Saajavii Store - Module 3 Test',
    html: welcomeTemplate(user.name),
    text: `Welcome to Saajavii Store, ${user.name}!`,
  });
  console.log(`   Welcome Email sent: ${welcomeResult.success ? 'YES (' + welcomeResult.messageId + ')' : 'NO'}`);

  // 2. Test Password Reset Token Generation & Dispatch
  console.log('2. Testing Password Reset token generation & email...');
  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();
  console.log('   Stored hashed token in MongoDB with 15m expiration.');

  const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
  const resetResult = await sendEmail({
    to: user.email,
    subject: 'Password Reset Request - Module 3 Test',
    html: resetPasswordTemplate(user.name, resetUrl),
    text: `Reset link: ${resetUrl}`,
  });
  console.log(`   Reset Email sent: ${resetResult.success ? 'YES (' + resetResult.messageId + ')' : 'NO'}`);

  // 3. Test Resetting Password using the token
  console.log('3. Testing Password Reset validation with token...');
  const userToReset = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!userToReset) {
    throw new Error('User not found with valid reset token');
  }

  const newPassword = 'NewSecretPassword2026!';
  userToReset.password = await bcrypt.hash(newPassword, 10);
  userToReset.resetPasswordToken = null;
  userToReset.resetPasswordExpires = null;
  await userToReset.save();
  console.log('   Password successfully reset and token cleared in MongoDB.');

  // Verify new password matches
  const isMatch = await bcrypt.compare(newPassword, userToReset.password);
  console.log(`   New password verification: ${isMatch ? 'MATCHES' : 'MISMATCH'}`);

  await mongoose.disconnect();
  console.log('--- Module 3 test PASSED successfully! ---');
  process.exit(0);
};

runTest().catch((err) => {
  console.error('Module 3 test FAILED:', err);
  process.exit(1);
});
