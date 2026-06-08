const User = require('../models/User');

// @POST /api/users/wishlist/toggle
const toggleWishlist = async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user._id);
  const idx = user.wishlist.indexOf(productId);
  let action;
  if (idx >= 0) {
    user.wishlist.splice(idx, 1);
    action = 'removed';
  } else {
    user.wishlist.push(productId);
    action = 'added';
  }
  await user.save();
  res.json({ success: true, message: `${action === 'added' ? 'Added to' : 'Removed from'} wishlist`, wishlist: user.wishlist, action });
};

// @GET /api/users/wishlist
const getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json({ success: true, wishlist: user.wishlist });
};

// @POST /api/users/addresses
const addAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (req.body.isDefault) {
    user.addresses.forEach(a => (a.isDefault = false));
  }
  user.addresses.push(req.body);
  await user.save();
  res.json({ success: true, message: 'Address added', addresses: user.addresses });
};

// @PUT /api/users/addresses/:id
const updateAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.id);
  if (!addr) return res.status(404).json({ success: false, message: 'Address not found' });
  if (req.body.isDefault) user.addresses.forEach(a => (a.isDefault = false));
  Object.assign(addr, req.body);
  await user.save();
  res.json({ success: true, message: 'Address updated', addresses: user.addresses });
};

// @DELETE /api/users/addresses/:id
const deleteAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.id);
  await user.save();
  res.json({ success: true, message: 'Address deleted', addresses: user.addresses });
};

module.exports = { toggleWishlist, getWishlist, addAddress, updateAddress, deleteAddress };
