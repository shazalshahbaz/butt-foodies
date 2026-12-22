import mongoose from 'mongoose';
import { env } from './env.js';

const STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getDbStatus = () => STATE_LABELS[mongoose.connection.readyState] || 'unknown';

export const connectDB = async () => {
  if (!env.mongoUri) {
    console.warn('[DB] MONGO_URI is not set. Starting server without a database connection.');
    return false;
  }

  mongoose.connection.on('connected', () => {
    console.log('[DB] MongoDB Atlas connected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[DB] Connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected');
  });

  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    console.error(`[DB] Initial connection failed: ${error.message}`);
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    return false;
  }
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('[DB] MongoDB connection closed');
  }
};