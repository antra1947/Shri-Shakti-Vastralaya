const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const ctrl = require('../controllers/orderController');

// Customer
router.post('/', protect, ctrl.createOrder);
router.get('/my', protect, ctrl.getMyOrders);
router.get('/:orderId', protect, ctrl.getOrder);
router.patch('/:orderId/cancel', protect, ctrl.cancelOrder);
router.patch('/:orderId/return', protect, ctrl.requestReturn);

// Admin
router.get('/admin/all', protect, adminOnly, ctrl.adminGetOrders);
router.get('/admin/stats', protect, adminOnly, ctrl.adminGetStats);
router.patch('/admin/:id/status', protect, adminOnly, ctrl.adminUpdateOrderStatus);

module.exports = router;
