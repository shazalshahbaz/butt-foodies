import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: '' },
    images: [imageSchema],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    regularPrice: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0, default: null },
    ingredients: [{ type: String, trim: true }],
    sizes: [optionSchema],
    addOns: [optionSchema],
    available: { type: Boolean, default: true },
    preparationTime: { type: String, default: '15–20 min' },
    featured: { type: Boolean, default: false },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.virtual('effectivePrice').get(function () {
  if (this.discountPrice !== null && this.discountPrice < this.regularPrice) {
    return this.discountPrice;
  }
  return this.regularPrice;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.model('Product', productSchema);