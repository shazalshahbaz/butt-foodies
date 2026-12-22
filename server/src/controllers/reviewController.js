import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const recalcProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const update =
    stats.length > 0
      ? { averageRating: Number(stats[0].avgRating.toFixed(1)), reviewsCount: stats[0].count }
      : { averageRating: 0, reviewsCount: 0 };

  await Product.findByIdAndUpdate(productId, update);
};

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('customer', 'name')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: reviews.length, data: reviews });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const { product, rating, comment } = req.body;
  const prodDoc = await Product.findById(product);
  if (!prodDoc) throw new ApiError(404, 'Product not found.');

  const review = await Review.findOneAndUpdate(
    { customer: req.user._id, product: prodDoc._id },
    { rating, comment },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  await recalcProductRating(prodDoc._id);
  res.status(201).json({ success: true, data: review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found.');

  if (
    review.customer.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not allowed to delete this review.');
  }

  await review.deleteOne();
  await recalcProductRating(review.product);
  res.status(200).json({ success: true, message: 'Review deleted.' });
});