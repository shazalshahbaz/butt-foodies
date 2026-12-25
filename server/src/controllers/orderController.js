import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { sendNewOrderEmails, sendOrderStatusEmail } from '../services/notifications/emailService.js';
import { calculateCouponDiscount } from './couponController.js';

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

  // 1. Prevent duplicate orders using idempotency key
  if (idempotencyKey) {
    const existingOrder = await Order.findOne({ idempotencyKey });
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        duplicatePrevented: true,
        data: existingOrder,
      });
    }
  }

  // 2. Validate cart
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  // 3. Fetch real product prices & availability from MongoDB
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
    if (!product) {
      throw new ApiError(404, 'One or more products no longer exist.');
    }
    if (!product.available) {
      throw new ApiError(400, `"${product.name}" is currently out of stock.`);
    }

    const basePrice =
      product.discountPrice !== null && product.discountPrice < product.regularPrice
        ? product.discountPrice
        : product.regularPrice;

    // Validate selected size from DB
    let selectedSize = null;
    let sizePrice = 0;
    if (reqItem.sizeName) {
      const dbSize = product.sizes.find((s) => s.name === reqItem.sizeName);
      if (!dbSize) {
        throw new ApiError(400, `Invalid size "${reqItem.sizeName}" for ${product.name}.`);
      }
      selectedSize = { name: dbSize.name, price: dbSize.price };
      sizePrice = dbSize.price;
    }

    // Validate selected add-ons from DB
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

  // 4. Validate coupon on server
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

  // 5. Unique order number
  const orderNumber = `BF-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;

  // 6. Save order (NEVER mark unpaid online order as paid)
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
  });

  // 7. Create Payment record (strictly Pending until verified)
  await Payment.create({
    order: order._id,
    gateway: paymentMethod,
    transactionId: `TXN-${orderNumber}`,
    amount: grandTotal,
    currency: 'PKR',
    status: 'Pending',
  });

  // Optional notification if registered user exists
  if (req.user?._id) {
    await Notification.create({
      customer: req.user._id,
      order: order._id,
      channel: 'IN_APP',
      message: `Order ${orderNumber} placed (Total: Rs. ${grandTotal}).`,
      deliveryStatus: 'Sent',
    });
  }
      // Send Admin + Customer emails in background (never blocks order creation)
  sendNewOrderEmails(order).catch((err) =>
    console.error('[EMAIL] New order email failed:', err.message)
  );
  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    data: order,
  });
});

// Public guest tracking by order number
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
  const { orderStatus, estimatedDeliveryTime, paymentStatus } = req.body;
  const updates = {};
  if (orderStatus) updates.orderStatus = orderStatus;
  if (estimatedDeliveryTime) updates.estimatedDeliveryTime = estimatedDeliveryTime;
  if (paymentStatus) updates.paymentStatus = paymentStatus;

  const order = await Order.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!order) throw new ApiError(404, 'Order not found.');

  if (paymentStatus) {
    await Payment.findOneAndUpdate({ order: order._id }, { status: paymentStatus });
  }
   if (orderStatus) {
    sendOrderStatusEmail(order).catch((err) =>
      console.error('[EMAIL] Status update email failed:', err.message)
    );
  }
  res.status(200).json({ success: true, data: order });
});