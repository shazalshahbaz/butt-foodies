import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const getMyNotifications = asyncHandler(async (req, res) => {
  const data = await Notification.find({ customer: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: data.length, data });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const note = await Notification.findOneAndUpdate(
    { _id: req.params.id, customer: req.user._id },
    { read: true },
    { new: true }
  );
  if (!note) throw new ApiError(404, 'Notification not found.');
  res.status(200).json({ success: true, data: note });
});

export const createNotification = asyncHandler(async (req, res) => {
  const note = await Notification.create({ ...req.body, deliveryStatus: 'Sent' });
  res.status(201).json({ success: true, data: note });
});