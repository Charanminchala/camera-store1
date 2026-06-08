const mongoose = require('mongoose');

const specSchema = new mongoose.Schema({
  key: String,
  value: String,
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  brand: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ['cameras', 'lenses', 'accessories', 'tripods', 'bags', 'lighting', 'filters', 'memory'],
  },
  subcategory: String,
  description: { type: String, required: true },
  shortDescription: String,
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  images: [{ url: String, alt: String }],
  specs: [specSchema],
  stock: { type: Number, required: true, default: 0, min: 0 },
  sku: { type: String, unique: true },
  tags: [String],
  isFeatured: { type: Boolean, default: false },
  isNew: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews: { type: Number, default: 0 },
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
  },
  warranty: { type: String, default: '1 Year' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ name: 'text', brand: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, brand: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
