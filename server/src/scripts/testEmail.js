import dotenv from 'dotenv';
dotenv.config();

import { sendEmail, isEmailConfigured } from '../services/notifications/emailService.js';

const run = async () => {
  console.log('EMAIL_USER:', process.env.EMAIL_USER ? 'SET' : 'MISSING');
  console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? `SET (${process.env.EMAIL_PASS.length} chars)` : 'MISSING');
  console.log('Configured:', isEmailConfigured());

  const result = await sendEmail({
    to: process.env.ADMIN_NOTIFICATION_EMAIL || process.env.EMAIL_USER,
    subject: 'Butt Foodies Test Email',
    text: 'If you received this, Gmail notifications are working!',
    html: '<h2>Butt Foodies Test Email</h2><p>Gmail notifications are working 100%!</p>',
  });

  console.log('RESULT:', result);
};

run();