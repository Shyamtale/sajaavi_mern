import sendEmail from '../utils/sendEmail.js';
import { welcomeTemplate } from '../utils/emailTemplates.js';
import dotenv from 'dotenv';

dotenv.config();

const testSend = async () => {
  console.log('--- Testing Module 2: Core Email Service & Template ---');
  
  const recipient = process.env.EMAIL_USER;
  console.log(`Sending a test Welcome Email to: ${recipient}`);

  const html = welcomeTemplate('Test User');
  const result = await sendEmail({
    to: recipient,
    subject: 'Welcome to Saajavii Store - Test Email',
    html,
    text: 'Welcome to Saajavii Store! This is a test email.',
  });

  if (result.success) {
    console.log(`Module 2 test PASSED! Message ID: ${result.messageId}`);
  } else {
    console.log(`Module 2 test FAILED: ${result.error}`);
  }

  process.exit(result.success ? 0 : 1);
};

testSend();
