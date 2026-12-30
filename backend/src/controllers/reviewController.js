const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// POST /api/reviews (product review or QR store review)
const createReview = async (req, res, next) => {
  try {
    const { productId, floor, rating, title, comment, customerName, isQRReview } = req.body;

    // Prevent duplicate reviews
    if (productId && req.user) {
      const existing = await Review.findOne({ product: productId, customer: req.user._id });
      if (existing) {
        return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });
      }
      // Check verified purchase
      const order = await Order.findOne({
        customer: req.user._id,
        'items.product': productId,
        status: 'delivered',
      });
    }

    const review = await Review.create({
      product: productId || null,
      floor: floor || (productId ? undefined : 'both'),
      customer: req.user?._id,
      customerName: req.user?.name || customerName || 'Anonymous',
      rating,
      title,
      comment,
      isQRReview: !!isQRReview,
      isApproved: false, // admin must approve
      verifiedPurchase: false,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback! It will appear after admin approval.',
      review,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/product/:productId
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      isApproved: true,
      isRejected: false,
    }).sort({ createdAt: -1 }).lean();

    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/store (approved QR/store reviews for homepage Customer Love Wall)
const getStoreReviews = async (req, res, next) => {
  try {
    const { floor, featured } = req.query;
    const filter = { isApproved: true, isRejected: false, isQRReview: true };
    if (floor) filter.floor = { $in: [floor, 'both'] };
    if (featured === 'true') filter.isFeatured = true;

    const reviews = await Review.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(20)
      .lean();

    res.json({ success: true, reviews });
  } catch (err) {
    next(err);
  }
};

// ADMIN: GET /api/admin/reviews
const adminGetReviews = async (req, res, next) => {
  try {
    const { isApproved, isQRReview, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (isApproved !== undefined) filter.isApproved = isApproved === 'true';
    if (isQRReview !== undefined) filter.isQRReview = isQRReview === 'true';

    const total = await Review.countDocuments(filter);
    const reviews = await Review.find(filter)
      .populate('product', 'name slug')
      .populate('customer', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({ success: true, total, reviews });
  } catch (err) {
    next(err);
  }
};

// ADMIN: PATCH /api/admin/reviews/:id
const adminUpdateReview = async (req, res, next) => {
  try {
    const { isApproved, isRejected, isFeatured, adminNote } = req.body;
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved, isRejected, isFeatured, adminNote },
      { new: true }
    );
    if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });

    // Update product's review summary if product review
    if (review.product && isApproved) {
      await updateProductReviewSummary(review.product);
    }

    res.json({ success: true, message: 'Review updated!', review });
  } catch (err) {
    next(err);
  }
};

// ADMIN: DELETE /api/admin/reviews/:id
const adminDeleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (review?.product) await updateProductReviewSummary(review.product);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

async function updateProductReviewSummary(productId) {
  const reviews = await Review.find({ product: productId, isApproved: true });
  const total = reviews.length;
  const avg = total > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / total : 0;
  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach(r => { if (breakdown[r.rating] !== undefined) breakdown[r.rating]++; });

  await Product.findByIdAndUpdate(productId, {
    'reviewSummary.averageRating': Math.round(avg * 10) / 10,
    'reviewSummary.totalReviews': total,
    'reviewSummary.ratingBreakdown': breakdown,
  });
}

module.exports = { createReview, getProductReviews, getStoreReviews, adminGetReviews, adminUpdateReview, adminDeleteReview };
