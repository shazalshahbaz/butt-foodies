import { env } from '../../config/env.js';

const cfg = env.payments.easypaisa;

export const isEasypaisaEnabled = () =>
  Boolean(cfg.storeId && cfg.hashKey && cfg.apiUrl);

export const verifyEasypaisaWebhook = () => {
  // Intentionally returns false until official merchant verification spec is configured
  return isEasypaisaEnabled() ? false : false;
};

export const initiateEasypaisaPayment = async ({ order, transactionId }) => {
  if (!isEasypaisaEnabled()) {
    return {
      enabled: false,
      status: 'DISABLED_MISSING_CREDENTIALS',
      message:
        'Easypaisa integration is disabled. Configure EASYPAISA_STORE_ID, EASYPAISA_HASH_KEY, and official EASYPAISA_API_URL in server/.env.',
    };
  }

  return {
    enabled: true,
    mode: env.payments.mode,
    provider: 'EASYPAISA',
    transactionId,
    amount: order.grandTotal,
    currency: 'PKR',
    message: 'Easypaisa adapter ready — attach official merchant API payload mapping per your portal docs.',
  };
};