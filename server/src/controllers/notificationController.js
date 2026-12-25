import Notification from '../models/Notification.js';
import NotificationSetting from '../models/NotificationSetting.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { getOrCreateSettings } from '../services/notifications/notificationDispatcher.js';
import { isSmsConfigured, sendSms } from '../services/notifications/smsService.js';
import { isWhatsAppConfigured, sendWhatsApp } from '../services/notifications/whatsappService.js';

export const getNotificationSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.status(200).json({
    success: true,
    data: {
      ...settings.toObject(),
      providersStatus: {
        smsConfigured: isSmsConfigured(),
        whatsappConfigured: isWhatsAppConfigured(),
      },
    },
  });
});

export const updateNotificationSettings = asyncHandler(async (req, res) => {
  const { smsEnabled, whatsappEnabled, smsProvider, whatsappProvider } = req.body;
  const settings = await NotificationSetting.findOneAndUpdate(
    { key: 'global' },
    {
      ...(smsEnabled !== undefined && { smsEnabled: Boolean(smsEnabled) }),
      ...(whatsappEnabled !== undefined && { whatsappEnabled: Boolean(whatsappEnabled) }),
      ...(smsProvider && { smsProvider }),
      ...(whatsappProvider && { whatsappProvider }),
    },
    { upsert: true, new: true }
  );
  res.status(200).json({ success: true, data: settings });
});

export const getNotificationHistory = asyncHandler(async (req, res) => {
  const { channel, status } = req.query;
  const filter = {};
  if (channel) filter.channel = channel;
  if (status) filter.deliveryStatus = status;

  const logs = await Notification.find(filter)
    .populate('order', 'orderNumber customerName orderStatus')
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(200).json({ success: true, count: logs.length, data: logs });
});

export const retryFailedNotification = asyncHandler(async (req, res) => {
  const note = await Notification.findById(req.params.id);
  if (!note) throw new ApiError(404, 'Notification log not found.');

  if (note.deliveryStatus !== 'Failed') {
    throw new ApiError(400, 'Only Failed notifications can be retried.');
  }
  if (note.retryCount >= note.maxRetries) {
    throw new ApiError(400, 'Maximum retry limit reached.');
  }

  const outcome =
    note.channel === 'SMS'
      ? await sendSms({ to: note.recipientPhone, message: note.message })
      : await sendWhatsApp({
          to: note.recipientPhone,
          message: note.message,
          templateName: note.templateName,
        });

  note.retryCount += 1;
  note.deliveryStatus = outcome.status;
  note.providerMessageId = outcome.providerMessageId || note.providerMessageId;
  note.errorReason = outcome.error || '';
  await note.save();

  res.status(200).json({ success: true, data: note });
});