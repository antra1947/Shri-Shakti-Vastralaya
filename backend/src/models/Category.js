const mongoose = require('mongoose');

const subcategorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true },
  image: { type: String },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
});

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  image: { type: String },
  floor: {
    type: String,
    enum: ['ground', 'first', 'both'],
    required: true,
  },
  // ground = Shri Shakti Vastralaya, first = Arpit Gupta Parivar Collections
  subcategories: [subcategorySchema],
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
}, {
  timestamps: true,
});

categorySchema.index({ floor: 1 });
categorySchema.index({ isActive: 1 });

module.exports = mongoose.model('Category', categorySchema);
