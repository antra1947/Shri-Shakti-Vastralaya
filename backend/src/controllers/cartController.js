const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name slug thumbnail sellingPrice originalPrice discount stock isActive floor colors sizes');

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Remove inactive/deleted products
    cart.items = cart.items.filter(item => item.product && item.product.isActive);

    // Recalculate prices
    let subtotal = 0;
    for (const item of cart.items) {
      item.price = item.product.sellingPrice;
      subtotal += item.price * item.quantity;
    }

    await cart.save();

    const StoreSettings = require('../models/StoreSettings');
    const settings = await StoreSettings.findOne();
    const freeAbove = settings?.delivery?.freeDeliveryAbove || 500;
    const stdCharge = settings?.delivery?.standardCharge || 50;
    const deliveryCharge = subtotal >= freeAbove ? 0 : (subtotal > 0 ? stdCharge : 0);

    res.json({
      success: true,
      cart: {
        ...cart.toJSON(),
        subtotal,
        deliveryCharge,
        total: Math.max(0, subtotal + deliveryCharge - (cart.couponDiscount || 0)),
        freeDeliveryAbove: freeAbove,
      },
    });
  } catch (err) {
    next(err);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, size, color } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not available.' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} units available.`,
      });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIdx = cart.items.findIndex(
      item => item.product.toString() === productId &&
        item.size === size && item.color === color
    );

    if (existingIdx > -1) {
      const newQty = cart.items[existingIdx].quantity + quantity;
      if (newQty > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more. Only ${product.stock} units available.`,
        });
      }
      cart.items[existingIdx].quantity = newQty;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        size,
        color,
        price: product.sellingPrice,
      });
    }

    cart.lastActivity = new Date();
    await cart.save();

    res.json({ success: true, message: 'Added to cart!', itemCount: cart.itemCount });
  } catch (err) {
    next(err);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });

    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    } else {
      const product = await Product.findById(item.product);
      if (quantity > product.stock) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} units available.` });
      }
      item.quantity = quantity;
    }

    await cart.save();
    res.json({ success: true, message: 'Cart updated.' });
  } catch (err) {
    next(err);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });

    cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    await cart.save();
    res.json({ success: true, message: 'Item removed from cart.' });
  } catch (err) {
    next(err);
  }
};

const applyCoupon = async (req, res, next) => {
  try {
    const { couponCode } = req.body;
    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'sellingPrice');

    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' });

    const subtotal = cart.items.reduce((sum, item) => sum + (item.product?.sellingPrice || 0) * item.quantity, 0);

    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code.' });

    const validity = coupon.isValid(req.user._id, subtotal);
    if (!validity.valid) return res.status(400).json({ success: false, message: validity.message });

    const discount = coupon.calculateDiscount(subtotal);
    cart.couponCode = coupon.code;
    cart.couponDiscount = discount;
    await cart.save();

    res.json({
      success: true,
      message: `Coupon applied! You save ₹${discount.toFixed(0)}.`,
      couponDiscount: discount,
    });
  } catch (err) {
    next(err);
  }
};

const removeCoupon = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { couponCode: null, couponDiscount: 0 }
    );
    res.json({ success: true, message: 'Coupon removed.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, applyCoupon, removeCoupon };
