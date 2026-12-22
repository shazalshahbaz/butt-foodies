import { env } from '../config/env.js';
import { getDbStatus } from '../config/db.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';

export const getHealthStatus = (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Butt Foodies API is running',
    environment: env.nodeEnv,
    database: getDbStatus(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
  });
};