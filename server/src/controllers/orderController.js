import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Payment from '../models/Payment.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { calculateCouponDiscount } from './couponController.js';

const DELIVERY_FEE = 150;
const FREE_DELIVERY_ABOVE = 2000;

export const createOrder = asyncHandler(async (req, res) => {
  const { items, couponCode, deliveryAddress, customerPhone, paymentMethod = 'COD' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item.');
  }

  // Strictly compute every price from the database — NEVER trust frontend prices
  let subtotal = 0;
  const orderItems = [];

  for (const reqItem of items) {
    const product = await Product.findById(reqItem.productId);
    if (!product || !product.available) {
      throw new ApiError(400, `Product unavailable or not found: ${reqItem.productId}`);
    }

    const quantity = Math.max(1, Number(reqItem.quantity) || 1);
    const basePrice =
      product.discountPrice !== null && product.discountPrice < product.regularPrice
        ? product.discountPrice
        : product.regularPrice;

    // Validate size price from DB product
    let selectedSize = null;
    let sizePrice = 0;
    if (reqItem.sizeName) {
      const dbSize = product.sizes.find((s) => s.name === reqItem.sizeName);
      if (dbSize) {
        selectedSize = { name: dbSize.name, price: dbSize.price };
        sizePrice = dbSize.price;
      }
    }

    // Validate add-ons from DB product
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
      unitPrice,
      size: selectedSize,
      addOns: selectedAddOns,
      quantity,
      lineTotal,
    });
  }

  // Validate coupon server-side
  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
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
    customer: req.user._id,
    items: orderItems,
    couponCode: appliedCoupon,
    subtotal,
    deliveryCharges,
    discount,
    grandTotal,
    deliveryAddress,
    customerPhone,
    paymentMethod,
    paymentStatus: 'Pending', // Always starts Pending on server
    orderStatus: 'Placed',
  });

  // Create Payment record (server authoritative)
  await Payment.create({
    order: order._id,
    gateway: paymentMethod,
    transactionId: `TXN-${orderNumber}`,
    amount: grandTotal,
    currency: 'PKR',
    status: 'Pending',
  });

  // Create Notification record
  await Notification.create({
    customer: req.user._id,
    order: order._id,
    channel: 'IN_APP',
    message: `Your order ${orderNumber} has been placed (Total: Rs. ${grandTotal}).`,
    deliveryStatus: 'Sent',
  });

  res.status(201).json({ success: true, data: order });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

export const getOrderByNumber = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber }).populate(
    'customer',
    'name email phone'
  );
  if (!order) throw new ApiError(404, 'Order not found.');

  const isOwner = order.customer._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Forbidden: cannot view this order.');
  }
  res.status(200).json({ success: true, data: order });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { orderStatus: status } : {};
  const orders = await Order.find(filter)
    .populate('customer', 'name email phone')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, estimatedDeliveryTime } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      ...(orderStatus && { orderStatus }),
      ...(estimatedDeliveryTime && { estimatedDeliveryTime }),
    },
    { new: true, runValidators: true }
  );
  if (!order) throw new ApiError(404, 'Order not found.');

  if (orderStatus) {
    await Notification.create({
      customer: order.customer,
      order: order._id,
      channel: 'IN_APP',
      message: `Order ${order.orderNumber} status updated to: ${orderStatus}.`,
      deliveryStatus: 'Sent',
    });
  }

  res.status(200).json({ success: true, data: order });
});