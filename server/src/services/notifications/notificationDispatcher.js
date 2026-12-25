import Notification from '../../models/Notification.js';
import NotificationSetting from '../../models/NotificationSetting.js';
import { buildOrderMessage } from './notificationTemplates.js';
import { sendSms } from './smsService.js';
import { sendWhatsApp } from './whatsappService.js';

export const getOrCreateSettings = async () => {
  let settings = await NotificationSetting.findOne({ key: 'global' });
  if (!settings) {
    settings = await NotificationSetting.create({ key: 'global' });
  }
  return settings;
};

export const dispatchOrderNotification = async ({
  order,
  event,
  consent = true,
}) => {
  const settings = await getOrCreateSettings();
  const { templateName, text } = buildOrderMessage(event, {
    orderNumber: order.orderNumber,
    eta: order.estimatedDeliveryTime || '35-45 minutes',
    total: order.grandTotal,
  });

  const channels = ['SMS', 'WHATSAPP'];
  const results = [];

  for (const channel of channels) {
    const dedupeKey = `${order._id}|${event}|${channel}`;
    const existing = await Notification.findOne({ dedupeKey });
    if (existing) {
      results.push({ channel, skipped: true, reason: 'duplicate' });
      continue;
    }

    const enabled = channel === 'SMS' ? settings.smsEnabled : settings.whatsappEnabled;
    let deliveryStatus = 'Disabled';
    let provider = channel === 'SMS' ? 'sms' : 'meta_whatsapp_cloud';
    let providerMessageId = '';
    let errorReason = '';

    if (!consent) {
      deliveryStatus = 'Skipped_OptOut';
      errorReason = 'Customer opted out of notifications.';
    } else if (!enabled) {
      deliveryStatus = 'Disabled';
      errorReason = `${channel} channel is disabled in Admin Settings.`;
    } else {
      const outcome =
        channel === 'SMS'
          ? await sendSms({ to: order.customerPhone, message: text })
          : await sendWhatsApp({
              to: order.customerPhone,
              message: text,
              templateName,
              orderNumber: order.orderNumber,
            });
      deliveryStatus = outcome.status;
      provider = outcome.provider;
      providerMessageId = outcome.providerMessageId || '';
      errorReason = outcome.error || '';
    }

    const log = await Notification.create({
      order: order._id,
      recipientPhone: order.customerPhone,
      event,
      channel,
      templateName,
      message: text,
      dedupeKey,
      deliveryStatus,
      provider,
      providerMessageId,
      errorReason,
    });

    results.push(log);
  }

  return results;
};