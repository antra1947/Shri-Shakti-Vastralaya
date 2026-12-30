const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/paymentController');

router.post('/razorpay/create-order', protect, ctrl.createRazorpayOrder);
router.post('/razorpay/verify', protect, ctrl.verifyRazorpayPayment);

module.exports = router;
