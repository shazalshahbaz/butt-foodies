import dotenv from 'dotenv';

dotenv.config();

const requiredInProduction = ['MONGO_URI', 'JWT_SECRET'];

if (process.env.NODE_ENV === 'production') {
  const missing = requiredInProduction.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  payments: {
    mode: process.env.PAYMENT_MODE || 'sandbox',
    jazzcash: {
      merchantId: process.env.JAZZCASH_MERCHANT_ID || '',
      password: process.env.JAZZCASH_PASSWORD || '',
      integritySalt: process.env.JAZZCASH_INTEGRITY_SALT || '',
      apiUrl: process.env.JAZZCASH_API_URL || '',
      returnUrl: process.env.JAZZCASH_RETURN_URL || '',
    },
    easypaisa: {
      storeId: process.env.EASYPAISA_STORE_ID || '',
      hashKey: process.env.EASYPAISA_HASH_KEY || '',
      apiUrl: process.env.EASYPAISA_API_URL || '',
      returnUrl: process.env.EASYPAISA_RETURN_URL || '',
    },
    card: {
      providerName: process.env.CARD_GATEWAY_NAME || '',
      secretKey: process.env.CARD_GATEWAY_SECRET_KEY || '',
      webhookSecret: process.env.CARD_GATEWAY_WEBHOOK_SECRET || '',
      apiUrl: process.env.CARD_GATEWAY_API_URL || '',
    },
  },
};