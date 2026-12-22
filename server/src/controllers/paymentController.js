import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getAllPayments = asyncHandler(async (_req, res) => {
  const payments = await Payment.find()
    .populate({ path: 'order', select: 'orderNumber grandTotal orderStatus customer' })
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

  await Order.findByIdAndUpdate(payment.order, { paymentStatus: status });
  res.status(200).json({ success: true, data: payment });
});