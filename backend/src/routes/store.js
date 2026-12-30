const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const ctrl = require('../controllers/storeController');

router.get('/settings', ctrl.getStoreSettings);
router.patch('/settings', protect, adminOnly, ctrl.updateStoreSettings);
router.post('/upload-banner', protect, adminOnly, upload.single('image'), ctrl.uploadBannerImage);

module.exports = router;
