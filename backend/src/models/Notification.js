const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  // null user = broadcast notification
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['order', 'offer', 'price_drop', 'back_in_stock', 'general', 'review'],
    default: 'general',
  },
  isRead: { type: Boolean, default: false },
  link: { type: String }, // deep link to relevant screen
  image: { type: String },
  data: { type: mongoose.Schema.Types.Mixed },
}, {
  timestamps: true,
});

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
