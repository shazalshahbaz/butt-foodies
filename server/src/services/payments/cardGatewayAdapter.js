import crypto from 'crypto';
import { env } from '../../config/env.js';

const cfg = env.payments.card;

export const isCardGatewayEnabled = () =>
  Boolean(cfg.providerName && cfg.secretKey && cfg.webhookSecret && cfg.apiUrl);

export const verifyCardWebhookSignature = (rawPayload, signatureHeader) => {
  if (!isCardGatewayEnabled() || !signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', cfg.webhookSecret)
    .update(rawPayload)
    .digest('hex');

  const a = Buffer.from(expected);
  const b = Buffer.from(String(signatureHeader));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

export const initiateCardPayment = async ({ order, transactionId }) => {
  if (!isCardGatewayEnabled()) {
    return {
      enabled: false,
      status: 'DISABLED_MISSING_CREDENTIALS',
      message:
        'Card gateway integration is disabled. Configure CARD_GATEWAY_NAME, CARD_GATEWAY_SECRET_KEY, CARD_GATEWAY_WEBHOOK_SECRET, and official CARD_GATEWAY_API_URL in server/.env.',
    };
  }

  return {
    enabled: true,
    mode: env.payments.mode,
    provider: 'CARD',
    gatewayName: cfg.providerName,
    transactionId,
    amount: order.grandTotal,
    currency: 'PKR',
    message: 'Card gateway adapter ready — never collect raw card numbers/CVV on your server; use hosted checkout.',
  };
};