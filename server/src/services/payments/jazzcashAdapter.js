import crypto from 'crypto';
import { env } from '../../config/env.js';

const cfg = env.payments.jazzcash;

export const isJazzCashEnabled = () =>
  Boolean(cfg.merchantId && cfg.password && cfg.integritySalt && cfg.apiUrl);

export const verifyJazzCashSignature = (payload = {}) => {
  if (!cfg.integritySalt || !payload.pp_SecureHash) return false;

  const sortedKeys = Object.keys(payload)
    .filter((k) => k !== 'pp_SecureHash' && payload[k] !== '' && payload[k] !== undefined)
    .sort();

  const message = `${cfg.integritySalt}&${sortedKeys.map((k) => payload[k]).join('&')}`;
  const expected = crypto.createHmac('sha256', cfg.integritySalt).update(message).digest('hex');

  const a = Buffer.from(expected.toUpperCase());
  const b = Buffer.from(String(payload.pp_SecureHash).toUpperCase());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const initiateJazzCashPayment = async ({ order, transactionId }) => {
  if (!isJazzCashEnabled()) {
    return {
      enabled: false,
      status: 'DISABLED_MISSING_CREDENTIALS',
      message:
        'JazzCash integration is disabled. Configure JAZZCASH_MERCHANT_ID, JAZZCASH_PASSWORD, JAZZCASH_INTEGRITY_SALT, and official JAZZCASH_API_URL in server/.env.',
    };
  }

  // Return safe signed metadata for official merchant endpoint integration
  return {
    enabled: true,
    mode: env.payments.mode,
    provider: 'JAZZCASH',
    endpointConfigured: true,
    transactionId,
    amount: order.grandTotal,
    currency: 'PKR',
    message: 'JazzCash sandbox request ready — attach official merchant payload mapping per your portal docs.',
  };
};