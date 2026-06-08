const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @POST /api/orders
const createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod, notes } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }
  // Validate stock
  for (const item of cart.items) {
    if (!item.product || item.product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${item.product?.name || 'a product'}`,
      });
    }
  }
  const items = cart.items.map(i => ({
    product: i.product._id,
    name: i.product.name,
    image: i.product.images[0]?.url || '',
    price: i.price,
    quantity: i.quantity,
  }));
  const itemsPrice = items.reduce((t, i) => t + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice > 5000 ? 0 : 199;
  const taxPrice = Math.round(itemsPrice * 0.18);
  const discountAmount = cart.discount ? Math.round(itemsPrice * cart.discount / 100) : 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice - discountAmount;

  const order = await Order.create({
    user: req.user._id,
    items,
    shippingAddress,
    paymentMethod: paymentMethod || 'mock',
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    discount: discountAmount,
    couponCode: cart.couponCode,
    notes,
    isPaid: paymentMethod === 'mock',
    paidAt: paymentMethod === 'mock' ? new Date() : undefined,
    orderStatus: paymentMethod === 'mock' ? 'confirmed' : 'pending',
  });

  // Decrement stock
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
  }

  // Clear cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: null, discount: 0 });

  res.status(201).json({ success: true, message: 'Order placed successfully', order });
};

// @GET /api/orders/my
const getMyOrders = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const total = await Order.countDocuments({ user: req.user._id });
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
};

// @GET /api/orders/:id
const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  res.json({ success: true, order });
};

// @PUT /api/orders/:id/pay
const markOrderPaid = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  order.isPaid = true;
  order.paidAt = new Date();
  order.orderStatus = 'confirmed';
  order.paymentResult = req.body.paymentResult;
  await order.save();
  res.json({ success: true, message: 'Payment confirmed', order });
};

// @PUT /api/orders/:id/cancel
const cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  if (['shipped', 'delivered'].includes(order.orderStatus)) {
    return res.status(400).json({ success: false, message: 'Cannot cancel this order' });
  }
  order.orderStatus = 'cancelled';
  await order.save();
  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }
  res.json({ success: true, message: 'Order cancelled', order });
};

module.exports = { createOrder, getMyOrders, getOrder, markOrderPaid, cancelOrder };
