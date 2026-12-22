import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    size: { name: String, price: { type: Number, default: 0 } },
    addOns: [{ name: String, price: { type: Number, default: 0 } }],
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    couponCode: { type: String, default: null },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharges: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    deliveryAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      instructions: { type: String, default: '' },
    },
    customerPhone: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ['COD', 'CARD', 'ONLINE'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    orderStatus: {
      type: String,
      enum: ['Placed', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
    estimatedDeliveryTime: { type: String, default: '30–40 min' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);