const express = require('express');
const router = express.Router();
const { getDashboard, getAllOrders, updateOrderStatus, getAllUsers, toggleUserStatus, getInventory, updateStock } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);
router.get('/dashboard', getDashboard);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/inventory', getInventory);
router.put('/inventory/:id', updateStock);

module.exports = router;
