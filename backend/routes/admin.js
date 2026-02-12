const express = require('express');
const router = express.Router();
const { auth, role } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// All admin routes require authentication and admin role
router.get('/stats', auth, role(['admin']), adminController.getStats);
router.get('/analytics', auth, role(['admin']), adminController.getAnalytics);
router.get('/vets', auth, role(['admin']), adminController.getVets);
router.get('/sellers', auth, role(['admin']), adminController.getSellers);
router.get('/buyers', auth, role(['admin']), adminController.getBuyers);
router.get('/products', auth, role(['admin']), adminController.getProducts);
router.get('/pets', auth, role(['admin']), adminController.getPets);
router.get('/services', auth, role(['admin']), adminController.getServices);
router.get('/orders', auth, role(['admin']), adminController.getOrders);

// User management routes
router.get('/users/:id', auth, role(['admin']), adminController.getUserById);
router.put('/users/:id', auth, role(['admin']), adminController.updateUser);
router.delete('/users/:id', auth, role(['admin']), adminController.deleteUser);

// Shadow ban routes
router.post('/shadow-ban', auth, role(['admin']), adminController.shadowBanUser);
router.delete('/shadow-ban/:userId', auth, role(['admin']), adminController.removeShadowBan);

// User queries routes
router.get('/queries', auth, role(['admin']), adminController.getUserQueries);
router.put('/queries/:queryId/review', auth, role(['admin']), adminController.reviewUserQuery);
router.delete('/queries/:queryId', auth, role(['admin']), adminController.deleteUserQuery);
router.delete('/queries', auth, role(['admin']), adminController.deleteAllQueries);

// Pet management routes
router.post('/pets/appointment-pets/delete', auth, role(['admin']), adminController.deleteAppointmentPets);

module.exports = router;

