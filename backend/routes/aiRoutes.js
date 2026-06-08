const express = require('express');
const router = express.Router();
const { chatbot, getRecommendations } = require('../controllers/aiController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.post('/chat', optionalAuth, chatbot);
router.post('/recommendations', optionalAuth, getRecommendations);

module.exports = router;
