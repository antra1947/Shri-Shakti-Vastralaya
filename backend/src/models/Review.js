const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  // null product = store review (via QR code)
  floor: { type: String, enum: ['ground', 'first', 'both'] },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String, default: 'Anonymous' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String },
  comment: { type: String, required: true },
  images: [{ type: String }],
  isQRReview: { type: Boolean, default: false }, // from physical store QR scan
  isApproved: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isRejected: { type: Boolean, default: false },
  adminNote: { type: String },
  helpfulVotes: { type: Number, default: 0 },
  verifiedPurchase: { type: Boolean, default: false },
}, {
  timestamps: true,
});

reviewSchema.index({ product: 1, isApproved: 1 });
reviewSchema.index({ floor: 1, isQRReview: 1, isApproved: 1 });
reviewSchema.index({ customer: 1 });
reviewSchema.index({ isApproved: 1, isFeatured: 1 });

module.exports = mongoose.model('Review', reviewSchema);
