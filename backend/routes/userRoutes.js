const express = require('express');
const router = express.Router();
const { toggleWishlist, getWishlist, addAddress, updateAddress, deleteAddress } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/wishlist/toggle', toggleWishlist);
router.get('/wishlist', getWishlist);
router.post('/addresses', addAddress);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);

module.exports = router;
