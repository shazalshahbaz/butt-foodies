export const NOTIFICATION_EVENTS = {
  ORDER_CONFIRMED: 'ORDER_CONFIRMED',
  PAYMENT_SUCCESSFUL: 'PAYMENT_SUCCESSFUL',
  ORDER_PREPARING: 'ORDER_PREPARING',
  ORDER_READY: 'ORDER_READY',
  OUT_FOR_DELIVERY: 'ORDER_DELIVERED' === 'x' ? '' : 'OUT_FOR_DELIVERY',
  ORDER_DELIVERED: 'ORDER_DELIVERED',
  ORDER_CANCELLED: 'ORDER_CANCELLED',
};

export const buildOrderMessage = (event, { orderNumber, eta = '35-45 minutes', total = 0 }) => {
  switch (event) {
    case 'ORDER_CONFIRMED':
      return {
        templateName: 'bf_order_confirmed',
        text: `Assalam-o-Alaikum! Your Butt Foodies order #${orderNumber} has been confirmed. Your food is expected to arrive in ${eta}. Thank you!`,
      };
    case 'PAYMENT_SUCCESSFUL':
      return {
        templateName: 'bf_payment_received',
        text: `Assalam-o-Alaikum! Payment of Rs. ${total} for Butt Foodies order #${orderNumber} has been verified. Thank you!`,
      };
    case 'ORDER_PREPARING':
      return {
        templateName: 'bf_order_preparing',
        text: `Butt Foodies update: Our kitchen has started preparing your order #${orderNumber}.`,
      };
    case 'ORDER_READY':
      return {
        templateName: 'bf_order_ready',
        text: `Butt Foodies update: Your order #${orderNumber} is freshly packed and ready for dispatch.`,
      };
    case 'OUT_FOR_DELIVERY':
      return {
        templateName: 'bf_out_for_delivery',
        text: `Butt Foodies update: Your order #${orderNumber} is out for delivery! Expected arrival: ${eta}.`,
      };
    case 'ORDER_DELIVERED':
      return {
        templateName: 'bf_order_delivered',
        text: `Your Butt Foodies order #${orderNumber} has been delivered. Enjoy your meal!`,
      };
    case 'ORDER_CANCELLED':
      return {
        templateName: 'bf_order_cancelled',
        text: `Your Butt Foodies order #${orderNumber} has been cancelled. Contact us if you need any help.`,
      };
    default:
      return { templateName: 'bf_general_update', text: `Update for Butt Foodies order #${orderNumber}.` };
  }
};