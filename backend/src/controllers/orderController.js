const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const StoreSettings = require('../models/StoreSettings');

// POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const {
      items, deliveryAddress, paymentMethod,
      couponCode, customerNote, isWhatsappOrder,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No items in order.' });
    }

    // Validate stock and build order items
    const orderItems = [];
    let itemsTotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Product not available: ${item.product}`,
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.thumbnail || product.images[0],
        floor: product.floor,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice,
        discount: product.discount,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        sku: product.sku,
      });
      itemsTotal += product.sellingPrice * item.quantity;
    }

    // Delivery charge
    const settings = await StoreSettings.findOne();
    const freeAbove = settings?.delivery?.freeDeliveryAbove || 500;
    const stdCharge = settings?.delivery?.standardCharge || 50;
    const deliveryCharge = itemsTotal >= freeAbove ? 0 : stdCharge;

    // Coupon
    let couponDiscount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
      if (coupon) {
        const validity = coupon.isValid(req.user._id, itemsTotal);
        if (validity.valid) {
          couponDiscount = coupon.calculateDiscount(itemsTotal);
          appliedCoupon = coupon;
        }
      }
    }

    const totalAmount = Math.max(0, itemsTotal + deliveryCharge - couponDiscount);

    // Create order
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      deliveryAddress,
      itemsTotal,
      deliveryCharge,
      couponCode: appliedCoupon?.code,
      couponDiscount,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      customerNote,
      isWhatsappOrder: !!isWhatsappOrder,
    });

    // Deduct stock
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, totalSold: item.quantity },
      });
    }

    // Mark coupon used
    if (appliedCoupon) {
      appliedCoupon.usedCount += 1;
      appliedCoupon.usedBy.push(req.user._id);
      await appliedCoupon.save();
    }

    // Clear cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: null, couponDiscount: 0 });

    const populated = await Order.findById(order._id).populate('items.product', 'name thumbnail');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: populated,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders (customer's orders)
const getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { customer: req.user._id };
    if (status) filter.status = status;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({ success: true, total, orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:orderId
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
      customer: req.user._id,
    }).populate('items.product', 'name thumbnail slug');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:orderId/cancel
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, customer: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    const cancellableStatuses = ['placed', 'confirmed', 'processing'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel order with status: ${order.status}`,
      });
    }

    order.status = 'cancelled';
    order.adminNote = `Cancelled by customer: ${req.body.reason || 'No reason provided'}`;
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, totalSold: -item.quantity },
      });
    }

    res.json({ success: true, message: 'Order cancelled.', order });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:orderId/return
const requestReturn = async (req, res, next) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, customer: req.user._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    if (order.status !== 'delivered') {
      return res.status(400).json({ success: false, message: 'Only delivered orders can be returned.' });
    }

    order.status = 'return_requested';
    order.returnReason = req.body.reason;
    await order.save();

    res.json({ success: true, message: 'Return request submitted.', order });
  } catch (err) {
    next(err);
  }
};

// ---- ADMIN ----

// GET /api/admin/orders
const adminGetOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search, startDate, endDate } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { orderId: { $regex: search, $options: 'i' } },
      ];
    }
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    res.json({ success: true, total, orders });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/orders/:id/status
const adminUpdateOrderStatus = async (req, res, next) => {
  try {
    const { status, message, trackingNumber, courierName, estimatedDelivery } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

    order.status = status;
    if (message) order.statusHistory[order.statusHistory.length - 1].message = message;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (courierName) order.courierName = courierName;
    if (estimatedDelivery) order.estimatedDelivery = estimatedDelivery;
    if (status === 'delivered') order.deliveredAt = new Date();

    await order.save();
    res.json({ success: true, message: 'Order status updated!', order });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/stats
const adminGetStats = async (req, res, next) => {
  try {
    const [
      totalOrders, pendingOrders, deliveredOrders, cancelledOrders,
      totalCustomers, totalProducts, lowStockProducts,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ['placed', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery'] } }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' }),
      require('../models/User').countDocuments({ role: 'customer' }),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, stock: { $lte: 5 } }),
    ]);

    // Revenue calculation
    const revenueResult = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyRevenue = await Order.aggregate([
      { $match: { status: 'delivered', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalOrders, pendingOrders, deliveredOrders, cancelledOrders,
        totalCustomers, totalProducts, lowStockProducts, totalRevenue,
      },
      monthlyRevenue,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder, getMyOrders, getOrder, cancelOrder, requestReturn,
  adminGetOrders, adminUpdateOrderStatus, adminGetStats,
};
