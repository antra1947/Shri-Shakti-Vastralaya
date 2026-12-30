const router = require('express').Router();
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const ctrl = require('../controllers/productController');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/', ctrl.getProducts);
router.get('/search/suggestions', ctrl.getSearchSuggestions);
router.get('/:slug', optionalAuth, ctrl.getProduct);
router.get('/:id/similar', ctrl.getSimilarProducts);

// Admin routes
router.post('/admin', protect, adminOnly, ctrl.createProduct);
router.patch('/admin/:id', protect, adminOnly, ctrl.updateProduct);
router.delete('/admin/:id', protect, adminOnly, ctrl.deleteProduct);
router.post('/admin/:id/images', protect, adminOnly, upload.array('images', 10), ctrl.uploadProductImages);

module.exports = router;
