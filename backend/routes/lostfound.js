const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const lostFoundController = require('../controllers/lostFoundController');

// All roles can view and post
router.get('/', lostFoundController.getAllLostFound);
router.post('/', auth, lostFoundController.createLostFound);
router.put('/:id', auth, lostFoundController.updateLostFound);
router.delete('/:id', auth, lostFoundController.deleteLostFound);
// Delete all entries (for reset)
router.delete('/reset/all', auth, lostFoundController.deleteAllLostFound);

module.exports = router;
