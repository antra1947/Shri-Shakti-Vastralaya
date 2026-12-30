const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String },
  floor: { type: String, enum: ['ground', 'first'] },
  sellingPrice: { type: Number, required: true },
  originalPrice: { type: Number },
  discount: { type: Number, default: 0 },
  quantity: { type: Number, required: true, min: 1 },
  size: { type: String },
  color: { type: String },
  sku: { type: String },
});

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  message: { type: String },
  timestamp: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    default: () => `OMI-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
  },

  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],

  // Address snapshot at time of order
  deliveryAddress: {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },

  // Pricing
  itemsTotal: { type: Number, required: true },
  deliveryCharge: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: { type: String },
  couponDiscount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },

  // Payment
  paymentMethod: {
    type: String,
    enum: ['cod', 'upi', 'card', 'netbanking', 'razorpay', 'whatsapp'],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending',
  },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  razorpaySignature: { type: String },

  // Order Status
  status: {
    type: String,
    enum: [
      'placed', 'confirmed', 'processing', 'packed',
      'shipped', 'out_for_delivery', 'delivered',
      'cancelled', 'return_requested', 'returned',
      'refund_initiated', 'refunded'
    ],
    default: 'placed',
  },
  statusHistory: [statusHistorySchema],

  // Tracking
  trackingNumber: { type: String },
  courierName: { type: String },
  estimatedDelivery: { type: Date },
  deliveredAt: { type: Date },

  // Returns
  returnReason: { type: String },
  refundAmount: { type: Number },

  // Notes
  customerNote: { type: String },
  adminNote: { type: String },

  // Invoice
  invoiceNumber: { type: String },
  invoiceUrl: { type: String },

  // WhatsApp order flag
  isWhatsappOrder: { type: Boolean, default: false },
}, {
  timestamps: true,
});

// Add status to history on status change
orderSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status });
  }
  next();
});

orderSchema.index({ orderId: 1 });
orderSchema.index({ customer: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model('Order', orderSchema);
