import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    provider: {
      type: String,
      enum: ['COD', 'JAZZCASH', 'EASYPAISA', 'CARD'],
      required: true,
      default: 'COD',
    },
    gateway: { type: String, required: true, default: 'COD' },
    transactionId: { type: String, required: true, unique: true },
    idempotencyKey: { type: String, unique: true, sparse: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'PKR' },
    status: {
      type: String,
      enum: ['Pending Payment', 'Pending', 'Paid', 'Payment Failed', 'Cancelled', 'Refunded'],
      default: 'Pending Payment',
    },
    processedEventIds: [{ type: String }],
    gatewayResponseRef: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Payment', paymentSchema);