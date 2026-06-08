const Review = require('../models/Review');
const Order = require('../models/Order');

// @GET /api/reviews/product/:productId
const getProductReviews = async (req, res) => {
  const { page = 1, limit = 10, sort = 'createdAt', order = 'desc' } = req.query;
  const query = { product: req.params.productId, isApproved: true };
  const total = await Review.countDocuments(query);
  const sortObj = {}; sortObj[sort] = order === 'asc' ? 1 : -1;
  const reviews = await Review.find(query)
    .populate('user', 'name avatar')
    .sort(sortObj)
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const ratingDist = await Review.aggregate([
    { $match: query },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
  ]);
  res.json({ success: true, reviews, total, pages: Math.ceil(total / limit), ratingDist });
};

// @POST /api/reviews
const createReview = async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  const existing = await Review.findOne({ user: req.user._id, product: productId });
  if (existing) return res.status(400).json({ success: false, message: 'Already reviewed this product' });
  const verifiedOrder = await Order.findOne({
    user: req.user._id,
    'items.product': productId,
    isPaid: true,
  });
  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    title,
    comment,
    isVerifiedPurchase: !!verifiedOrder,
  });
  await review.populate('user', 'name avatar');
  res.status(201).json({ success: true, message: 'Review submitted', review });
};

// @DELETE /api/reviews/:id
const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  await review.deleteOne();
  res.json({ success: true, message: 'Review deleted' });
};

module.exports = { getProductReviews, createReview, deleteReview };
