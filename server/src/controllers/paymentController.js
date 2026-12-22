import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  getPublicPaymentMethods,
  initiateByProvider,
  verifyWebhookByProvider,
} from '../services/payments/paymentAdapterRegistry.js';

export const listPaymentMethods = asyncHandler(async (_req, res) => {
  res.status(200).json({ success: true, data: getPublicPaymentMethods() });
});

export const initiatePayment = asyncHandler(async (req, res) => {
  const { orderNumber, provider, idempotencyKey } = req.body;

  if (idempotencyKey) {
    const existing = await Payment.findOne({ idempotencyKey });
    if (existing) {
      return res.status(200).json({ success: true, duplicatePrevented: true, data: existing });
    }
  }

  const order = await Order.findOne({ orderNumber: String(orderNumber).toUpperCase().trim() });
  if (!order) throw new ApiError(404, 'Order not found.');

  if (order.paymentStatus === 'Paid') {
    throw new ApiError(400, 'This order is already paid.');
  }

  const transactionId = `TXN-${order.orderNumber}-${provider}`;
  const adapterResult = await initiateByProvider(provider, { order, transactionId });

  if (!adapterResult.enabled) {
    return res.status(503).json({
      success: false,
      status: adapterResult.status,
      message: adapterResult.message,
    });
  }

  const payment = await Payment.findOneAndUpdate(
    { order: order._id },
    {
      provider,
      gateway: provider,
      transactionId,
      ...(idempotencyKey && { idempotencyKey }),
      amount: order.grandTotal,
      currency: 'PKR',
      status: 'Pending Payment',
    },
    { upsert: true, new: true }
  );

  res.status(200).json({
    success: true,
    data: {
      payment,
      adapter: adapterResult,
    },
  });
});

// Server-to-server webhook ONLY (never trust client-side redirects)
export const handlePaymentWebhook = asyncHandler(async (req, res) => {
  const provider = String(req.params.provider || '').toUpperCase();
  const signatureHeader = req.headers['x-webhook-signature'] || req.body?.pp_SecureHash || '';

  const isVerified = verifyWebhookByProvider(provider, req.body, signatureHeader);
  if (!isVerified) {
    throw new ApiError(401, 'Webhook signature verification failed.');
  }

  const { transactionId, eventId, status } = req.body;
  const payment = await Payment.findOne({ transactionId });
  if (!payment) throw new ApiError(404, 'Transaction not found.');

  // Duplicate webhook protection
  if (eventId && payment.processedEventIds.includes(eventId)) {
    return res.status(200).json({ success: true, duplicateEventIgnored: true });
  }

  const allowedStatuses = ['Pending Payment', 'Paid', 'Payment Failed', 'Cancelled', 'Refunded'];
  const nextStatus = allowedStatuses.includes(status) ? status : 'Pending Payment';

  payment.status = nextStatus;
  payment.gatewayResponseRef = req.body;
  if (eventId) payment.processedEventIds.push(eventId);
  await payment.save();

  await Order.findByIdAndUpdate(payment.order, {
    paymentStatus: nextStatus === 'Payment Failed' ? 'Failed' : nextStatus === 'Pending Payment' ? 'Pending' : nextStatus,
  });

  res.status(200).json({ success: true, status: nextStatus });
});

export const getAllPayments = asyncHandler(async (_req, res) => {
  const payments = await Payment.find()
    .populate({ path: 'order', select: 'orderNumber grandTotal orderStatus customerName' })
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: payments.length, data: payments });
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { status, gatewayResponseRef } = req.body;
  const payment = await Payment.findByIdAndUpdate(
    req.params.id,
    { status, ...(gatewayResponseRef && { gatewayResponseRef }) },
    { new: true, runValidators: true }
  );
  if (!payment) throw new ApiError(404, 'Payment record not found.');

  await Order.findByIdAndUpdate(payment.order, {
    paymentStatus: status === 'Payment Failed' ? 'Failed' : status === 'Pending Payment' ? 'Pending' : status,
  });
  res.status(200).json({ success: true, data: payment });
});