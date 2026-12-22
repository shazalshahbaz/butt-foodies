import Coupon from '../models/Coupon.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const calculateCouponDiscount = (coupon, subtotal) => {
  if (!coupon || !coupon.active) return 0;
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) return 0;
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) return 0;
  if (subtotal < coupon.minOrderAmount) return 0;

  let discount =
    coupon.discountType === 'percent'
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscount !== null) discount = Math.min(discount, coupon.maxDiscount);
  return Math.min(discount, subtotal);
};

export const getCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: coupons.length, data: coupons });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: String(code).toUpperCase().trim() });

  if (!coupon || !coupon.active) throw new ApiError(404, 'Coupon not found or inactive.');
  if (new Date(coupon.expiryDate) < new Date()) throw new ApiError(400, 'Coupon has expired.');
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, 'Coupon usage limit reached.');
  }
  if (Number(subtotal) < coupon.minOrderAmount) {
    throw new ApiError(400, `Minimum order amount is Rs. ${coupon.minOrderAmount}.`);
  }

  const discount = calculateCouponDiscount(coupon, Number(subtotal));
  res.status(200).json({
    success: true,
    data: { code: coupon.code, discount, discountType: coupon.discountType },
  });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create({
    ...req.body,
    code: String(req.body.code).toUpperCase().trim(),
  });
  res.status(201).json({ success: true, data: coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new ApiError(404, 'Coupon not found.');
  res.status(200).json({ success: true, data: coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found.');
  res.status(200).json({ success: true, message: 'Coupon deleted.' });
});