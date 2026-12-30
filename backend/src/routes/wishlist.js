const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/wishlistController');

router.get('/', protect, ctrl.getWishlist);
router.post('/toggle', protect, ctrl.toggleWishlist);
router.post('/move-to-cart', protect, ctrl.moveToCart);

module.exports = router;
