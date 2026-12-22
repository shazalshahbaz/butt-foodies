import mongoose from 'mongoose';
import { env } from '../config/env.js';
import User from '../models/User.js';

const run = async () => {
  await mongoose.connect(env.mongoUri);

  const email = 'admin@buttfoodies.pk';
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log('[SEED] Existing user promoted to admin:', email);
  } else {
    await User.create({
      name: 'Butt Foodies Admin',
      email,
      phone: '03001234567',
      password: 'Password123',
      role: 'admin',
    });
    console.log('[SEED] Admin created!');
  }

  console.log('Email: admin@buttfoodies.pk');
  console.log('Password: Password123');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});