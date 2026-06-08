const Cart = require('../models/Cart');
const Product = require('../models/Product');

const COUPONS = {
  'CAMERA10': 10,
  'LENS20': 20,
  'FIRSTBUY': 15,
  'CSTORE5': 5,
};

// @GET /api/cart
const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name images price stock slug');
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  const itemsPrice = cart.items.reduce((t, i) => t + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice > 5000 ? 0 : 199;
  const taxPrice = Math.round(itemsPrice * 0.18);
  const discountAmount = cart.discount ? Math.round(itemsPrice * cart.discount / 100) : 0;
  const totalPrice = itemsPrice + shippingPrice + taxPrice - discountAmount;
  res.json({
    success: true,
    cart: { ...cart.toObject(), itemsPrice, shippingPrice, taxPrice, discountAmount, totalPrice },
  });
};

// @POST /api/cart/add
const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: 'Insufficient stock' });
  }
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existingIdx = cart.items.findIndex(i => i.product.toString() === productId);
  if (existingIdx >= 0) {
    cart.items[existingIdx].quantity = Math.min(cart.items[existingIdx].quantity + quantity, product.stock, 10);
  } else {
    cart.items.push({ product: productId, quantity, price: product.price });
  }
  await cart.save();
  await cart.populate('items.product', 'name images price stock slug');
  res.json({ success: true, message: 'Added to cart', cart });
};

// @PUT /api/cart/update
const updateCartItem = async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
  const item = cart.items.find(i => i.product.toString() === productId);
  if (!item) return res.status(404).json({ success: false, message: 'Item not in cart' });
  if (quantity <= 0) {
    cart.items = cart.items.filter(i => i.product.toString() !== productId);
  } else {
    const product = await Product.findById(productId);
    item.quantity = Math.min(quantity, product.stock, 10);
  }
  await cart.save();
  await cart.populate('items.product', 'name images price stock slug');
  res.json({ success: true, message: 'Cart updated', cart });
};

// @DELETE /api/cart/remove/:productId
const removeFromCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
  cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json({ success: true, message: 'Item removed', cart });
};

// @DELETE /api/cart/clear
const clearCart = async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: null, discount: 0 });
  res.json({ success: true, message: 'Cart cleared' });
};

// @POST /api/cart/coupon
const applyCoupon = async (req, res) => {
  const { code } = req.body;
  const discount = COUPONS[code?.toUpperCase()];
  if (!discount) {
    return res.status(400).json({ success: false, message: 'Invalid coupon code' });
  }
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { couponCode: code.toUpperCase(), discount },
    { new: true }
  );
  res.json({ success: true, message: `Coupon applied! ${discount}% off`, discount, cart });
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart, applyCoupon };
