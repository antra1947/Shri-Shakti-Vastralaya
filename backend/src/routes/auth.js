const router = require('express').Router();
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/authController');

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.get('/me', protect, ctrl.getMe);
router.post('/forgot-password', ctrl.forgotPassword);
router.post('/reset-password/:token', ctrl.resetPassword);
router.patch('/update-profile', protect, ctrl.updateProfile);
router.patch('/change-password', protect, ctrl.changePassword);
router.post('/addresses', protect, ctrl.addAddress);
router.patch('/addresses/:id', protect, ctrl.updateAddress);
router.delete('/addresses/:id', protect, ctrl.deleteAddress);

module.exports = router;
