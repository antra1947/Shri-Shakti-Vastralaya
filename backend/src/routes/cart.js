const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/cartController');

router.get('/', protect, ctrl.getCart);
router.post('/add', protect, ctrl.addToCart);
router.patch('/items/:itemId', protect, ctrl.updateCartItem);
router.delete('/items/:itemId', protect, ctrl.removeFromCart);
router.post('/coupon', protect, ctrl.applyCoupon);
router.delete('/coupon', protect, ctrl.removeCoupon);

module.exports = router;
