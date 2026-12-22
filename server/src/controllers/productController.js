import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const getProducts = asyncHandler(async (req, res) => {
  const { category, search, featured, available, minPrice, maxPrice, sort } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (featured !== undefined) filter.featured = featured === 'true';
  if (available !== undefined) filter.available = available === 'true';
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }
  if (minPrice || maxPrice) {
    filter.regularPrice = {};
    if (minPrice) filter.regularPrice.$gte = Number(minPrice);
    if (maxPrice) filter.regularPrice.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { regularPrice: 1 };
  else if (sort === 'price_desc') sortOption = { regularPrice: -1 };
  else if (sort === 'rating') sortOption = { averageRating: -1 };

  const products = await Product.find(filter).populate('category', 'name slug').sort(sortOption);
  res.status(200).json({ success: true, count: products.length, data: products });
});

export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const product = await Product.findOne(query).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found.');
  res.status(200).json({ success: true, data: product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const slug = `${slugify(req.body.name)}-${Date.now().toString().slice(-4)}`;
  const product = await Product.create({ ...req.body, slug });
  res.status(201).json({ success: true, data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name);
  const product = await Product.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new ApiError(404, 'Product not found.');
  res.status(200).json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found.');
  res.status(200).json({ success: true, message: 'Product deleted.' });
});