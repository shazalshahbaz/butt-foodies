import mongoose from 'mongoose';

const notificationSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'global' },
    smsEnabled: { type: Boolean, default: false },
    whatsappEnabled: { type: Boolean, default: false },
    smsProvider: { type: String, default: 'unconfigured' },
    whatsappProvider: { type: String, default: 'meta_whatsapp_cloud' },
  },
  { timestamps: true }
);

export default mongoose.model('NotificationSetting', notificationSettingSchema);