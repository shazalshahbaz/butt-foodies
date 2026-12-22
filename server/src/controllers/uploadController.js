import { asyncHandler } from '../middleware/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryUpload.js';

export const uploadProductImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please select at least one image to upload.');
  }

  const uploaded = await Promise.all(
    req.files.map((file) => uploadBufferToCloudinary(file.buffer, 'butt-foodies/products'))
  );

  res.status(201).json({
    success: true,
    count: uploaded.length,
    data: uploaded,
  });
});

export const deleteProductImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) throw new ApiError(400, 'publicId is required.');

  await deleteFromCloudinary(publicId);
  res.status(200).json({ success: true, message: 'Image removed from Cloudinary.' });
});