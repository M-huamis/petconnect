const express = require('express');
const router = express.Router();
const { auth, role } = require('../middleware/auth');
const orderController = require('../controllers/orderController');

// Buyer actions
router.post('/', auth, role(['buyer']), orderController.createOrder);
router.get('/mine', auth, role(['buyer']), orderController.getMyOrders);
router.put('/:id/cancel', auth, role(['buyer']), orderController.cancelOrder);

// Seller actions
router.get('/seller/mine', auth, role(['seller']), orderController.getSellerOrders);
router.put('/:id/cancel-seller', auth, role(['seller']), orderController.cancelOrderBySeller);

module.exports = router;
