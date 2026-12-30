const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: { type: String },
  discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
  discountValue: { type: Number, required: true, min: 0 },
  maxDiscount: { type: Number }, // cap for percentage discounts
  minOrderValue: { type: Number, default: 0 },
  applicableFloor: { type: String, enum: ['ground', 'first', 'both'], default: 'both' },
  applicableCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  usageLimit: { type: Number }, // null = unlimited
  usedCount: { type: Number, default: 0 },
  perUserLimit: { type: Number, default: 1 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  startDate: { type: Date, default: Date.now },
  expiryDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

couponSchema.methods.isValid = function (userId, orderValue, floor) {
  const now = new Date();
  if (!this.isActive) return { valid: false, message: 'Coupon is not active' };
  if (now < this.startDate) return { valid: false, message: 'Coupon is not yet valid' };
  if (now > this.expiryDate) return { valid: false, message: 'Coupon has expired' };
  if (this.usageLimit && this.usedCount >= this.usageLimit)
    return { valid: false, message: 'Coupon usage limit reached' };
  if (orderValue < this.minOrderValue)
    return { valid: false, message: `Minimum order value is ₹${this.minOrderValue}` };
  if (this.applicableFloor !== 'both' && floor && this.applicableFloor !== floor)
    return { valid: false, message: 'Coupon not applicable for this floor' };
  if (userId && this.perUserLimit) {
    const userUseCount = this.usedBy.filter(id => id.toString() === userId.toString()).length;
    if (userUseCount >= this.perUserLimit)
      return { valid: false, message: 'You have already used this coupon' };
  }
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (amount) {
  let discount = 0;
  if (this.discountType === 'percentage') {
    discount = (amount * this.discountValue) / 100;
    if (this.maxDiscount) discount = Math.min(discount, this.maxDiscount);
  } else {
    discount = this.discountValue;
  }
  return Math.min(discount, amount);
};

couponSchema.index({ code: 1 });
couponSchema.index({ isActive: 1 });
couponSchema.index({ expiryDate: 1 });

module.exports = mongoose.model('Coupon', couponSchema);
