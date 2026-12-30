const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  size: { type: String },
  color: { type: String },
  stock: { type: Number, default: 0, min: 0 },
  sku: { type: String },
  additionalPrice: { type: Number, default: 0 },
});

const reviewSummarySchema = new mongoose.Schema({
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  ratingBreakdown: {
    5: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    3: { type: Number, default: 0 },
    2: { type: Number, default: 0 },
    1: { type: Number, default: 0 },
  },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  shortDescription: { type: String },
  sku: { type: String, unique: true, sparse: true },

  // Pricing
  sellingPrice: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, required: true, min: 0 },
  discount: {
    type: Number,
    default: function () {
      if (this.originalPrice > 0) {
        return Math.round(((this.originalPrice - this.sellingPrice) / this.originalPrice) * 100);
      }
      return 0;
    },
  },

  // Floor assignment
  floor: {
    type: String,
    enum: ['ground', 'first'],
    required: true,
  },

  // Category
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subcategory: { type: String },

  // Product details
  fabric: { type: String },
  occasion: [{ type: String }],
  colors: [{ type: String }],
  sizes: [{ type: String }],
  variants: [variantSchema],

  // Images
  images: [{ type: String }],
  thumbnail: { type: String },

  // Stock (total / general if no variants)
  stock: { type: Number, default: 0, min: 0 },

  // Labels / badges
  isNewArrival: { type: Boolean, default: false },
  isBestseller: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isSpecialOffer: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },

  // Reviews summary (denormalized for performance)
  reviewSummary: { type: reviewSummarySchema, default: () => ({}) },

  // Tags for search
  tags: [{ type: String }],

  // SEO
  metaTitle: { type: String },
  metaDescription: { type: String },

  // Sales tracking
  totalSold: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// Virtual for in-stock status
productSchema.virtual('inStock').get(function () {
  if (this.variants && this.variants.length > 0) {
    return this.variants.some(v => v.stock > 0);
  }
  return this.stock > 0;
});

// Auto-calculate discount on save
productSchema.pre('save', function (next) {
  if (this.originalPrice > 0 && this.sellingPrice < this.originalPrice) {
    this.discount = Math.round(((this.originalPrice - this.sellingPrice) / this.originalPrice) * 100);
  } else {
    this.discount = 0;
  }
  next();
});

// Indexes
productSchema.index({ floor: 1 });
productSchema.index({ category: 1 });
productSchema.index({ sellingPrice: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isNewArrival: 1 });
productSchema.index({ isBestseller: 1 });
productSchema.index({ isTrending: 1 });
productSchema.index({ tags: 1 });
productSchema.index({
  name: 'text',
  description: 'text',
  tags: 'text',
  fabric: 'text',
  subcategory: 'text',
});

module.exports = mongoose.model('Product', productSchema);

