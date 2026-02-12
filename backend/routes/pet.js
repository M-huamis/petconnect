const express = require('express');
const router = express.Router();
const { auth, role } = require('../middleware/auth');
const petController = require('../controllers/petController');

// Public
router.get('/', petController.getAllPets);

// Seller only - get seller's own pets (MUST come before /:id route)
router.get('/seller/my-pets', auth, role(['seller']), petController.getSellerPets);
// Seller only - get seller's sold/completed pets
router.get('/seller/sold-pets', auth, role(['seller']), petController.getSellerSoldPets);

// Public - get pet by ID (dynamic route AFTER specific routes)
router.get('/:id', petController.getPetById);

// Seller only - create, update, delete
router.post('/', auth, role(['seller']), petController.createPet);
router.put('/:id', auth, role(['seller']), petController.updatePet);
router.delete('/:id', auth, role(['seller']), petController.deletePet);

module.exports = router; 