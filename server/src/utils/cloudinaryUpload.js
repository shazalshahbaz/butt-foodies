import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from './ApiError.js';

export const uploadBufferToCloudinary = (buffer, folder = 'butt-foodies/products') => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      500,
      'Cloudinary is not configured. Add CLOUDINARY_* variables in server/.env.'
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(new ApiError(500, `Cloudinary upload failed: ${error.message}`));
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return null;
  return cloudinary.uploader.destroy(publicId);
};