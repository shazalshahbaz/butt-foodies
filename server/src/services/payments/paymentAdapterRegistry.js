import { isJazzCashEnabled, initiateJazzCashPayment, verifyJazzCashSignature } from './jazzcashAdapter.js';
import { isEasypaisaEnabled, initiateEasypaisaPayment, verifyEasypaisaWebhook } from './easypaisaAdapter.js';
import { isCardGatewayEnabled, initiateCardPayment, verifyCardWebhookSignature } from './cardGatewayAdapter.js';

export const getPublicPaymentMethods = () => [
  { id: 'COD', name: 'Cash on Delivery', enabled: true, mode: 'live' },
  {
    id: 'JAZZCASH',
    name: 'JazzCash Mobile Wallet',
    enabled: isJazzCashEnabled(),
    mode: isJazzCashEnabled() ? 'sandbox-configured' : 'disabled-awaiting-merchant-keys',
  },
  {
    id: 'EASYPAISA',
    name: 'Easypaisa Mobile Wallet',
    enabled: isEasypaisaEnabled(),
    mode: isEasypaisaEnabled() ? 'sandbox-configured' : 'disabled-awaiting-merchant-keys',
  },
  {
    id: 'CARD',
    name: 'Debit / Credit Card',
    enabled: isCardGatewayEnabled(),
    mode: isCardGatewayEnabled() ? 'sandbox-configured' : 'disabled-awaiting-merchant-keys',
  },
];

export const initiateByProvider = async (provider, context) => {
  switch (provider) {
    case 'JAZZCASH':
      return initiateJazzCashPayment(context);
    case 'EASYPAISA':
      return initiateEasypaisaPayment(context);
    case 'CARD':
      return initiateCardPayment(context);
    case 'COD':
      return {
        enabled: true,
        provider: 'COD',
        status: 'Pending Payment',
        message: 'Cash on Delivery confirmed. Payment collected upon delivery.',
      };
    default:
      return { enabled: false, status: 'UNSUPPORTED_PROVIDER', message: 'Unsupported payment provider.' };
  }
};

export const verifyWebhookByProvider = (provider, body, signatureHeader) => {
  if (provider === 'JAZZCASH') return verifyJazzCashSignature(body);
  if (provider === 'EASYPAISA') return verifyEasypaisaWebhook(body, signatureHeader);
  if (provider === 'CARD') return verifyCardWebhookSignature(JSON.stringify(body), signatureHeader);
  return false;
};