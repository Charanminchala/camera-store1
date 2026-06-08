const Product = require('../models/Product');

// @GET /api/products
const getProducts = async (req, res) => {
  const {
    page = 1, limit = 12, category, brand, minPrice, maxPrice,
    sort = 'createdAt', order = 'desc', search, featured, newArrival, bestSeller,
  } = req.query;

  const query = { isActive: true };
  if (category) query.category = category;
  if (brand) query.brand = { $in: brand.split(',') };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (search) query.$text = { $search: search };
  if (featured === 'true') query.isFeatured = true;
  if (newArrival === 'true') query.isNew = true;
  if (bestSeller === 'true') query.isBestSeller = true;

  const sortObj = {};
  sortObj[sort] = order === 'asc' ? 1 : -1;

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({
    success: true,
    count: products.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: Number(page),
    products,
  });
};

// @GET /api/products/:slug
const getProduct = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
};

// @GET /api/products/id/:id
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
};

// @POST /api/products (Admin)
const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, message: 'Product created', product });
};

// @PUT /api/products/:id (Admin)
const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, message: 'Product updated', product });
};

// @DELETE /api/products/:id (Admin)
const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, message: 'Product deleted' });
};

// @GET /api/products/related/:id
const getRelatedProducts = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(4);
  res.json({ success: true, products: related });
};

// @GET /api/products/filters/meta
const getFilterMeta = async (req, res) => {
  const brands = await Product.distinct('brand', { isActive: true });
  const categories = await Product.distinct('category', { isActive: true });
  const priceRange = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } },
  ]);
  res.json({
    success: true,
    brands: brands.sort(),
    categories,
    priceRange: priceRange[0] || { min: 0, max: 500000 },
  });
};

module.exports = { getProducts, getProduct, getProductById, createProduct, updateProduct, deleteProduct, getRelatedProducts, getFilterMeta };
