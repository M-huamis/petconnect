const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const userQueryController = require('../controllers/userQueryController');

// User query routes (authenticated users)
router.post('/submit', auth, userQueryController.submitQuery);
router.get('/my-queries', auth, userQueryController.getMyQueries);
router.get('/shadow-ban-status', auth, userQueryController.getMyShadowBanStatus);

module.exports = router;

