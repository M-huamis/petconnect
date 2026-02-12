const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const inquiryController = require('../controllers/inquiryController');

// Create new inquiry
router.post('/', auth.auth, inquiryController.createInquiry);

// Get my inquiries (as buyer)
router.get('/my-inquiries', auth.auth, inquiryController.getMyInquiries);

// Cancel own inquiry (buyer)
router.patch('/:id/cancel', auth.auth, auth.role(['buyer']), inquiryController.cancelInquiryByBuyer);

// Get received inquiries (as seller)
router.get('/seller-inquiries', auth.auth, inquiryController.getSellerInquiries);

// Update inquiry status (seller only)
router.patch('/:id/status', auth.auth, inquiryController.updateInquiryStatus);

// Delete inquiry (seller only - completed/cancelled only)
router.delete('/:id', auth.auth, inquiryController.deleteInquiry);

// Delete all completed inquiries (seller only)
router.delete('/completed/all', auth.auth, inquiryController.deleteCompletedInquiries);

// Reset all orders, inquiries, and bookings for a seller (for testing)
router.delete('/reset/all', auth.auth, inquiryController.resetAllOrders);

module.exports = router;