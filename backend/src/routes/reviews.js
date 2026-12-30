const router = require('express').Router();
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const ctrl = require('../controllers/reviewController');

router.post('/', optionalAuth, ctrl.createReview);
router.get('/product/:productId', ctrl.getProductReviews);
router.get('/store', ctrl.getStoreReviews);
router.get('/admin/all', protect, adminOnly, ctrl.adminGetReviews);
router.patch('/admin/:id', protect, adminOnly, ctrl.adminUpdateReview);
router.delete('/admin/:id', protect, adminOnly, ctrl.adminDeleteReview);

module.exports = router;
