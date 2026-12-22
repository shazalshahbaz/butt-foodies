import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    channel: { type: String, enum: ['IN_APP', 'SMS', 'EMAIL', 'WHATSAPP'], default: 'IN_APP' },
    message: { type: String, required: true },
    deliveryStatus: { type: String, enum: ['Queued', 'Sent', 'Delivered', 'Failed'], default: 'Queued' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);