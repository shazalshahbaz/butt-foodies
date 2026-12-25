import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    recipientPhone: { type: String, required: true, trim: true },
    event: {
      type: String,
      enum: [
        'ORDER_CONFIRMED',
        'PAYMENT_SUCCESSFUL',
        'ORDER_PREPARING',
        'ORDER_READY',
        'OUT_FOR_DELIVERY',
        'ORDER_DELIVERED',
        'ORDER_CANCELLED',
        'MANUAL',
      ],
      required: true,
    },
    channel: { type: String, enum: ['SMS', 'WHATSAPP', 'IN_APP'], required: true },
    templateName: { type: String, default: '' },
    message: { type: String, required: true },
    dedupeKey: { type: String, unique: true, sparse: true },
    deliveryStatus: {
      type: String,
      enum: ['Queued', 'Sent', 'Delivered', 'Failed', 'Disabled', 'Skipped_OptOut'],
      default: 'Queued',
    },
    provider: { type: String, default: 'none' },
    providerMessageId: { type: String, default: '' },
    errorReason: { type: String, default: '' },
    retryCount: { type: Number, default: 0 },
    maxRetries: { type: Number, default: 3 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);