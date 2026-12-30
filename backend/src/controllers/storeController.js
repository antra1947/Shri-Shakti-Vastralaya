const StoreSettings = require('../models/StoreSettings');

const getStoreSettings = async (req, res, next) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create({});
    }
    res.json({ success: true, settings });
  } catch (err) {
    next(err);
  }
};

const updateStoreSettings = async (req, res, next) => {
  try {
    let settings = await StoreSettings.findOne();
    if (!settings) {
      settings = await StoreSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    res.json({ success: true, message: 'Store settings updated!', settings });
  } catch (err) {
    next(err);
  }
};

const uploadBannerImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded.' });
    res.json({ success: true, imageUrl: req.file.path });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStoreSettings, updateStoreSettings, uploadBannerImage };
