const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');

// @GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, reviews] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Review.countDocuments(),
  ]);

  const revenueResult = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } },
  ]);

  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email');

  const ordersByStatus = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  const monthlyRevenue = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const lowStockProducts = await Product.find({ stock: { $lte: 5 }, isActive: true })
    .select('name stock category brand')
    .limit(10);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalReviews: reviews,
      totalRevenue: revenueResult[0]?.total || 0,
    },
    recentOrders,
    ordersByStatus,
    monthlyRevenue,
    lowStockProducts,
  });
};

// @GET /api/admin/orders
const getAllOrders = async (req, res) => {
  const { page = 1, limit = 20, status, search } = req.query;
  const query = {};
  if (status) query.orderStatus = status;
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
};

// @PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
  const { status, trackingNumber } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { orderStatus: status, ...(trackingNumber && { trackingNumber }) },
    { new: true }
  ).populate('user', 'name email');
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  res.json({ success: true, message: 'Order status updated', order });
};

// @GET /api/admin/users
const getAllUsers = async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const total = await User.countDocuments();
  const users = await User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
  res.json({ success: true, users, total, pages: Math.ceil(total / limit) });
};

// @PUT /api/admin/users/:id/toggle-status
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
};

// @GET /api/admin/inventory
const getInventory = async (req, res) => {
  const { lowStock } = req.query;
  const query = { isActive: true };
  if (lowStock === 'true') query.stock = { $lte: 10 };
  const products = await Product.find(query).select('name sku stock category brand price').sort({ stock: 1 });
  res.json({ success: true, products });
};

// @PUT /api/admin/inventory/:id
const updateStock = async (req, res) => {
  const { stock } = req.body;
  const product = await Product.findByIdAndUpdate(req.params.id, { stock }, { new: true });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, message: 'Stock updated', product });
};

module.exports = { getDashboard, getAllOrders, updateOrderStatus, getAllUsers, toggleUserStatus, getInventory, updateStock };
