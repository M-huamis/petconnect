const express = require('express');
const router = express.Router();
const { auth, role } = require('../middleware/auth');
const serviceController = require('../controllers/serviceController');

// Public
router.get('/', serviceController.getAllServices);

// Seller only - must come before /:id route
router.get('/mine', auth, role(['seller']), serviceController.getMyServices);
// Seller: get raw service for editing (must come before /:id route)
router.get('/:id/edit', auth, role(['seller']), serviceController.getServiceForEdit);

// Public - get single service by ID (must come after specific routes)
router.get('/:id', serviceController.getServiceById);
router.post('/', auth, role(['seller']), serviceController.createService);
router.put('/:id', auth, role(['seller']), serviceController.updateService);
router.delete('/:id', auth, role(['seller']), serviceController.deleteService);

// Booking (any authenticated user)
router.post('/:id/book', auth, serviceController.bookService);

// Get bookings
router.get('/bookings/mine', auth, serviceController.getMyBookings); // Buyer: get their bookings
router.get('/bookings/provider', auth, role(['seller']), serviceController.getProviderBookings); // Seller: get their service bookings

// Update booking status (seller/provider only)
router.patch('/bookings/status', auth, serviceController.updateBookingStatus);

module.exports = router;


