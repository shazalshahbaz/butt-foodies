const normalizePhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  // Convert Pakistani local 03xx... to 923xx...
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits;
};

export const buildCustomerToRestaurantWhatsApp = (order, restaurantPhone) => {
  const itemsText = (order.items || [])
    .map((i) => `- ${i.quantity}x ${i.name} (Rs. ${i.price * i.quantity})`)
    .join('\n');

  const msg = [
    `*New Order — Butt Foodies*`,
    `Order ID: *${order.id}*`,
    `Name: ${order.customer?.name}`,
    `Phone: ${order.customer?.phone}`,
    `Address: ${order.customer?.address}, ${order.customer?.city}`,
    '',
    `*Items:*`,
    itemsText,
    '',
    `Total: *Rs. ${order.total}* (${order.paymentMethod})`,
  ].join('\n');

  return `https://wa.me/${normalizePhone(restaurantPhone)}?text=${encodeURIComponent(msg)}`;
};

export const buildAdminToCustomerWhatsApp = (order) => {
  const msg = [
    `Assalam-o-Alaikum ${order.customer?.name || 'Valued Customer'}!`,
    `Your *Butt Foodies* order *${order.id}* update:`,
    `Status: *${order.status}*`,
    `Estimated Delivery Time: *${order.estimatedTime || '30–40 min'}*`,
    `Total Amount: *Rs. ${order.total}* (${order.paymentMethod})`,
    '',
    `Thank you for ordering from Butt Foodies!`,
  ].join('\n');

  return `https://wa.me/${normalizePhone(order.customer?.phone)}?text=${encodeURIComponent(msg)}`;
};