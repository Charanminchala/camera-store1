const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrder, markOrderPaid, cancelOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrder);
router.put('/:id/pay', markOrderPaid);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
