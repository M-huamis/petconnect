const express = require('express');
const router = express.Router();

// Add root route handler for /api
router.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

const authRoutes = require('./auth');
const petRoutes = require('./pet');
const vetRoutes = require('./vet');
const appointmentRoutes = require('./appointment');
const productRoutes = require('./product');
const lostFoundRoutes = require('./lostfound');
const analyticsRoutes = require('./analytics');
const orderRoutes = require('./order');
const serviceRoutes = require('./service');
const notificationRoutes = require('./notification');
const inquiryRoutes = require('./inquiry');
const chatbotRoutes = require('./chatbot');
const vetPortalRoutes = require('./vetPortal');
const adminRoutes = require('./admin');
const userQueryRoutes = require('./userQuery');
// Add other route imports here as you build features

router.use('/auth', authRoutes);
router.use('/pets', petRoutes);
router.use('/vets', vetRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/products', productRoutes);
router.use('/lostfound', lostFoundRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/orders', orderRoutes);
router.use('/services', serviceRoutes);
router.use('/notifications', notificationRoutes);
router.use('/pet-inquiries', inquiryRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/vet-portal', vetPortalRoutes);
router.use('/admin', adminRoutes);
router.use('/user-queries', userQueryRoutes);
// Add other route uses here

module.exports = router; 