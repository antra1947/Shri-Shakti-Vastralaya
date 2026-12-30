const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  size: { type: String },
  color: { type: String },
  price: { type: Number }, // snapshot at time of adding
}, { _id: true });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [cartItemSchema],
  couponCode: { type: String },
  couponDiscount: { type: Number, default: 0 },
  lastActivity: { type: Date, default: Date.now },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

cartSchema.virtual('itemCount').get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

cartSchema.index({ user: 1 });

module.exports = mongoose.model('Cart', cartSchema);
