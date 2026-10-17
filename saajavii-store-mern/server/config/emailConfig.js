import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Configure Nodemailer transporter using Gmail SMTP
 * Uses credentials from .env: EMAIL_USER and EMAIL_PASS (Google App Password)
 */
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * Verifies if the SMTP transporter credentials and connection are valid.
 */
export const verifyEmailTransporter = async () => {
  try {
    await transporter.verify();
    console.log('✅ Nodemailer SMTP Transporter is ready to send emails');
    return true;
  } catch (error) {
    console.error('❌ Nodemailer SMTP Verification failed:', error.message);
    return false;
  }
};

export default transporter;
