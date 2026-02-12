const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const chatbotController = require('../controllers/chatbotController');

// Chat with AI
router.post('/chat', auth, chatbotController.chat);

// Get chat history
router.get('/history', auth, chatbotController.getChatHistory);

module.exports = router;

