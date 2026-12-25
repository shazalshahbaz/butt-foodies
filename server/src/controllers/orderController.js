import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Payment from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { calculateCouponDiscount } from './couponController.js';
import { sendNewOrderEmails, sendOrderStatusEmail } from '../services/notifications/emailService.js';
import { emitNewOrder, emitOrderUpdated } from '../config/socket.js';

const DELIVERY_FEE = 150;
const FREE_DELIVERY_ABOVE = 2000;

export const createOrder = asyncHandler(async (req, res) => {
  const {
    idempotencyKey,
    items,
    couponCode,
    customerName,
    customerPhone,
    customerEmail = '',
    deliveryAddress,
    paymentMethod = 'COD',
  } = req.body;

  if (idempotencyKey) {
    const existingOrder = await Order.findOne({ idempotencyKey });
    if (existingOrder) {
      return res.status(200).json({ success: true, duplicatePrevented: true, data: existingOrder });
    }
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  let subtotal = 0;
  const orderItems = [];

  for (const reqItem of items) {
    if (!mongoose.isValidObjectId(reqItem.productId)) {
      throw new ApiError(400, `Invalid product ID: ${reqItem.productId}`);
    }

    const quantity = Number(reqItem.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      throw new ApiError(400, 'Quantity must be a whole number between 1 and 50.');
    }

    const product = await Product.findById(reqItem.productId);
    if (!product) throw new ApiError(404, 'One or more products no longer exist.');
    if (!product.available) throw new ApiError(400, `"${product.name}" is currently out of stock.`);

    const basePrice =
      product.discountPrice !== null && product.discountPrice < product.regularPrice
        ? product.discountPrice
        : product.regularPrice;

    let selectedSize = null;
    let sizePrice = 0;
    if (reqItem.sizeName) {
      const dbSize = product.sizes.find((s) => s.name === reqItem.sizeName);
      if (!dbSize) throw new ApiError(400, `Invalid size "${reqItem.sizeName}" for ${product.name}.`);
      selectedSize = { name: dbSize.name, price: dbSize.price };
      sizePrice = dbSize.price;
    }

    const selectedAddOns = [];
    let addOnsPrice = 0;
    if (Array.isArray(reqItem.addOnNames)) {
      for (const name of reqItem.addOnNames) {
        const dbAddOn = product.addOns.find((a) => a.name === name);
        if (dbAddOn) {
          selectedAddOns.push({ name: dbAddOn.name, price: dbAddOn.price });
          addOnsPrice += dbAddOn.price;
        }
      }
    }

    const unitPrice = basePrice + sizePrice + addOnsPrice;
    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      unitPrice,
      size: selectedSize,
      addOns: selectedAddOns,
      quantity,
      lineTotal,
    });
  }

  let discount = 0;
  let appliedCoupon = null;
  if (couponCode && String(couponCode).trim()) {
    const coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase().trim() });
    discount = calculateCouponDiscount(coupon, subtotal);
    if (discount > 0) {
      appliedCoupon = coupon.code;
      await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });
    }
  }

  const deliveryCharges = subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const grandTotal = Math.max(0, subtotal + deliveryCharges - discount);
  const orderNumber = `BF-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;

  const order = await Order.create({
    orderNumber,
    idempotencyKey: idempotencyKey || undefined,
    customer: req.user?._id || null,
    customerName: customerName.trim(),
    customerEmail: customerEmail.trim(),
    customerPhone: customerPhone.trim(),
    items: orderItems,
    couponCode: appliedCoupon,
    subtotal,
    deliveryCharges,
    discount,
    grandTotal,
    deliveryAddress: {
      street: deliveryAddress.street.trim(),
      city: deliveryAddress.city.trim(),
      landmark: (deliveryAddress.landmark || '').trim(),
      instructions: (deliveryAddress.instructions || '').trim(),
    },
    paymentMethod,
    paymentStatus: 'Pending',
    orderStatus: 'Placed',
    statusHistory: [
      { status: 'Placed', note: 'Order placed by customer', updatedBy: 'customer' },
    ],
  });

  await Payment.create({
    order: order._id,
    provider: paymentMethod === 'ONLINE' ? 'JAZZCASH' : paymentMethod,
    gateway: paymentMethod,
    transactionId: `TXN-${orderNumber}`,
    amount: grandTotal,
    currency: 'PKR',
    status: 'Pending',
  });

  // Real-time alert to Admin Dashboard
  emitNewOrder(order);

  // Automatic Gmail notification (non-blocking)
  sendNewOrderEmails(order).catch((err) =>
    console.error('[EMAIL] New order email failed:', err.message)
  );

  res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
});

export const trackOrderByNumber = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    orderNumber: String(req.params.orderNumber).trim().toUpperCase(),
  });
  if (!order) throw new ApiError(404, 'Order not found. Please check your order number.');
  res.status(200).json({ success: true, data: order });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { orderStatus: status } : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, estimatedDeliveryTime, paymentStatus, cancelReason, note } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found.');

  if ((orderStatus === 'Cancelled' || orderStatus === 'Rejected') && !cancelReason?.trim()) {
    throw new ApiError(400, 'Please provide a reason when cancelling or rejecting an order.');
  }

  if (orderStatus && orderStatus !== order.orderStatus) {
    order.orderStatus = orderStatus;
    if (cancelReason) order.cancelReason = cancelReason.trim();
    order.statusHistory.push({
      status: orderStatus,
      note: cancelReason?.trim() || note?.trim() || `Status changed to ${orderStatus}`,
      updatedBy: req.user?.email || 'admin',
      changedAt: new Date(),
    });
  }

  if (estimatedDeliveryTime) order.estimatedDeliveryTime = estimatedDeliveryTime;
  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
    await Payment.findOneAndUpdate({ order: order._id }, { status: paymentStatus });
  }

  await order.save();

  // Real-time update to Customer Tracking + Admin Dashboard
  emitOrderUpdated(order);

  // Automatic status update email (non-blocking)
  if (orderStatus) {
    sendOrderStatusEmail(order).catch((err) =>
      console.error('[EMAIL] Status update email failed:', err.message)
    );
  }

  res.status(200).json({ success: true, data: order });
});