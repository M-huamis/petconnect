const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { auth } = require('../middleware/auth');

router.get('/', auth, notificationController.getNotifications);
router.put('/:id/read', auth, notificationController.markAsRead);
router.put('/mark-all-read', auth, notificationController.markAsRead);
router.delete('/:id', auth, notificationController.deleteNotification);
router.delete('/completed/all', auth, notificationController.deleteCompletedNotifications);

module.exports = router;
