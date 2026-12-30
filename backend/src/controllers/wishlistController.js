const User = require('../models/User');
const Product = require('../models/Product');

const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('wishlist', 'name slug thumbnail sellingPrice originalPrice discount stock isActive floor reviewSummary');
    const wishlist = user.wishlist.filter(p => p.isActive);
    res.json({ success: true, wishlist });
  } catch (err) {
    next(err);
  }
};

const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const user = await User.findById(req.user._id);
    const idx = user.wishlist.findIndex(id => id.toString() === productId);

    let action;
    if (idx > -1) {
      user.wishlist.splice(idx, 1);
      action = 'removed';
    } else {
      user.wishlist.push(productId);
      action = 'added';
    }
    await user.save();

    res.json({
      success: true,
      message: action === 'added' ? 'Added to wishlist!' : 'Removed from wishlist.',
      action,
      wishlistCount: user.wishlist.length,
    });
  } catch (err) {
    next(err);
  }
};

const moveToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    // Add to cart
    const Cart = require('../models/Cart');
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(400).json({ success: false, message: 'Product not available.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existing = cart.items.find(i => i.product.toString() === productId);
    if (!existing) {
      cart.items.push({ product: productId, quantity: 1, price: product.sellingPrice });
    }
    await cart.save();

    // Remove from wishlist
    await User.findByIdAndUpdate(req.user._id, { $pull: { wishlist: productId } });

    res.json({ success: true, message: 'Moved to cart!' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getWishlist, toggleWishlist, moveToCart };
