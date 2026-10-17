import { verifyEmailTransporter } from '../config/emailConfig.js';
import transporter from '../config/emailConfig.js';
import dotenv from 'dotenv';

dotenv.config();

const runTest = async () => {
  console.log('--- Testing Module 1: Email Transporter Configuration ---');
  console.log(`Checking Email User: ${process.env.EMAIL_USER ? process.env.EMAIL_USER : 'Not set'}`);
  console.log(`Password Configured: ${process.env.EMAIL_PASS ? 'Yes (length: ' + process.env.EMAIL_PASS.length + ')' : 'No'}`);
  
  const isReady = await verifyEmailTransporter();
  
  if (isReady) {
    console.log('Module 1 test PASSED: Credentials and SMTP connection are functional.');
  } else {
    console.log('Module 1 test FAILED: Could not connect to SMTP with given credentials.');
  }
  process.exit(isReady ? 0 : 1);
};

runTest();
