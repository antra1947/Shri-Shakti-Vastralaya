const Product = require('../models/Product');
const Category = require('../models/Category');

// GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      floor, category, subcategory, minPrice, maxPrice,
      color, size, fabric, occasion, discount, rating,
      inStock, isNewArrival, isBestseller, isTrending,
      isFeatured, isSpecialOffer,
      sort = 'createdAt', order = 'desc',
      page = 1, limit = 20, search,
    } = req.query;

    const filter = { isActive: true };

    if (floor) filter.floor = floor;
    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) filter.sellingPrice.$gte = Number(minPrice);
      if (maxPrice) filter.sellingPrice.$lte = Number(maxPrice);
    }
    if (color) filter.colors = { $in: [color] };
    if (size) filter.sizes = { $in: [size] };
    if (fabric) filter.fabric = { $regex: fabric, $options: 'i' };
    if (occasion) filter.occasion = { $in: [occasion] };
    if (discount) filter.discount = { $gte: Number(discount) };
    if (rating) filter['reviewSummary.averageRating'] = { $gte: Number(rating) };
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (isNewArrival === 'true') filter.isNewArrival = true;
    if (isBestseller === 'true') filter.isBestseller = true;
    if (isTrending === 'true') filter.isTrending = true;
    if (isFeatured === 'true') filter.isFeatured = true;
    if (isSpecialOffer === 'true') filter.isSpecialOffer = true;

    if (search) {
      filter.$text = { $search: search };
    }

    const sortMap = {
      'price_asc': { sellingPrice: 1 },
      'price_desc': { sellingPrice: -1 },
      'newest': { createdAt: -1 },
      'bestselling': { totalSold: -1 },
      'rating': { 'reviewSummary.averageRating': -1 },
      'recommended': { isFeatured: -1, totalSold: -1, 'reviewSummary.averageRating': -1 },
    };
    const sortQuery = sortMap[sort] || (search ? { score: { $meta: 'textScore' } } : { createdAt: -1 });

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter, search ? { score: { $meta: 'textScore' } } : {})
      .populate('category', 'name slug floor')
      .sort(sortQuery)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      count: products.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      products,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:slug
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate('category', 'name slug floor');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Increment view count
    await Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1 } });

    // Track recently viewed for authenticated users
    if (req.user) {
      await require('../models/User').findByIdAndUpdate(req.user._id, {
        $pull: { recentlyViewed: product._id },
      });
      await require('../models/User').findByIdAndUpdate(req.user._id, {
        $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 20 } },
      });
    }

    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id/similar
const getSimilarProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const similar = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true,
    }).limit(10).lean();

    res.json({ success: true, products: similar });
  } catch (err) {
    next(err);
  }
};

// ADMIN: POST /api/admin/products
const createProduct = async (req, res, next) => {
  try {
    const data = req.body;
    // Auto-generate slug
    if (!data.slug) {
      data.slug = data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') + '-' + Date.now();
    }
    const product = await Product.create(data);
    res.status(201).json({ success: true, message: 'Product created!', product });
  } catch (err) {
    next(err);
  }
};

// ADMIN: PATCH /api/admin/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product updated!', product });
  } catch (err) {
    next(err);
  }
};

// ADMIN: DELETE /api/admin/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deactivated.' });
  } catch (err) {
    next(err);
  }
};

// ADMIN: POST /api/admin/products/:id/images
const uploadProductImages = async (req, res, next) => {
  try {
    const imageUrls = req.files ? req.files.map(f => f.path) : [];
    if (imageUrls.length === 0) {
      return res.status(400).json({ success: false, message: 'No images uploaded.' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $push: { images: { $each: imageUrls } }, $set: { thumbnail: imageUrls[0] } },
      { new: true }
    );
    res.json({ success: true, message: 'Images uploaded!', images: product.images });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/search/suggestions
const getSearchSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ success: true, suggestions: [] });

    const products = await Product.find(
      { $text: { $search: q }, isActive: true },
      { score: { $meta: 'textScore' }, name: 1, thumbnail: 1, sellingPrice: 1, floor: 1 }
    ).sort({ score: { $meta: 'textScore' } }).limit(8).lean();

    res.json({ success: true, suggestions: products });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts, getProduct, getSimilarProducts,
  createProduct, updateProduct, deleteProduct,
  uploadProductImages, getSearchSuggestions,
};
