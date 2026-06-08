const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, getProductById, createProduct,
  updateProduct, deleteProduct, getRelatedProducts, getFilterMeta
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/filters/meta', getFilterMeta);
router.get('/', getProducts);
router.get('/id/:id', getProductById);
router.get('/related/:id', getRelatedProducts);
router.get('/:slug', getProduct);
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
