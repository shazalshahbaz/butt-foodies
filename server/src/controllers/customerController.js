import User from '../models/User.js';
import Order from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getCustomers = asyncHandler(async (_req, res) => {
  const customers = await User.find({ role: 'customer' })
    .select('-password')
    .sort({ createdAt: -1 });

  const stats = await Order.aggregate([
    {
      $group: {
        _id: '$customer',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$grandTotal' },
      },
    },
  ]);

  const statsMap = new Map(stats.map((s) => [s._id.toString(), s]));
  const data = customers.map((c) => {
    const s = statsMap.get(c._id.toString()) || { orderCount: 0, totalSpent: 0 };
    return {
      ...c.toObject(),
      orderCount: s.orderCount,
      totalSpent: s.totalSpent,
    };
  });

  res.status(200).json({ success: true, count: data.length, data });
});

export const getCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).select('-password');
  if (!customer) throw new ApiError(404, 'Customer not found.');
  const orders = await Order.find({ customer: customer._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { customer, orders } });
});