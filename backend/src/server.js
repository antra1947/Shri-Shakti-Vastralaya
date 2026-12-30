require('dotenv').config();
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// Security & middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = [
  'https://spectacular-clafoutis-cebdf5.netlify.app',
  'http://localhost:3000'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 300 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', app: 'Omi Bhaiya Ki Dukan API', version: '1.0.0' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/store', require('./routes/store'));

// Admin coupon routes inline
const couponRouter = require('express').Router();
const Coupon = require('./models/Coupon');
const { protect, adminOnly } = require('./middleware/auth');
couponRouter.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (err) { next(err); }
});
couponRouter.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, coupon });
  } catch (err) { next(err); }
});
couponRouter.patch('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, coupon });
  } catch (err) { next(err); }
});
couponRouter.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (err) { next(err); }
});
couponRouter.post('/validate', async (req, res, next) => {
  try {
    const coupon = await Coupon.findOne({ code: req.body.code?.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon.' });
    const validity = coupon.isValid(req.body.userId, req.body.amount);
    if (!validity.valid) return res.status(400).json({ success: false, message: validity.message });
    const discount = coupon.calculateDiscount(req.body.amount);
    res.json({ success: true, discount, coupon: { code: coupon.code, description: coupon.description } });
  } catch (err) { next(err); }
});
app.use('/api/coupons', couponRouter);

// Admin customer management
const adminRouter = require('express').Router();
const User = require('./models/User');
adminRouter.get('/customers', protect, adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total = await User.countDocuments({ role: 'customer' });
    const customers = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, total, customers });
  } catch (err) { next(err); }
});
adminRouter.patch('/customers/:id/toggle', protect, adminOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.` });
  } catch (err) { next(err); }
});

// Inventory management
const Product = require('./models/Product');
adminRouter.get('/inventory/low-stock', protect, adminOnly, async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true, stock: { $lte: 10 } })
      .populate('category', 'name')
      .sort({ stock: 1 });
    res.json({ success: true, products });
  } catch (err) { next(err); }
});
adminRouter.patch('/inventory/:productId/stock', protect, adminOnly, async (req, res, next) => {
  try {
    const { stock, action } = req.body; // action: 'set', 'add', 'subtract'
    let update;
    if (action === 'add') update = { $inc: { stock: Number(stock) } };
    else if (action === 'subtract') update = { $inc: { stock: -Number(stock) } };
    else update = { stock: Number(stock) };

    const product = await Product.findByIdAndUpdate(req.params.productId, update, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Stock updated!', stock: product.stock });
  } catch (err) { next(err); }
});

app.use('/api/admin', adminRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`\n🚀 Omi Bhaiya Ki Dukan API running on port ${PORT}`);
    console.log(`🌐 http://localhost:${PORT}`);
    console.log(`📊 Admin: ${process.env.ADMIN_EMAIL || 'admin@omibhaiyadukan.com'}\n`);
  });
};

startServer();
