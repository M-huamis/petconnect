const express = require('express');
const router = express.Router();
const adoptionController = require('../controllers/adoptionController');
const auth = require('../middleware/auth');

// Public routes
router.get('/', adoptionController.getAllPets);
router.get('/:id', adoptionController.getPetById);

// Protected routes
router.use(auth);
router.post('/', adoptionController.createPet);
router.put('/:id', adoptionController.updatePet);
router.delete('/:id', adoptionController.deletePet);
router.post('/:id/request', adoptionController.requestAdoption);

module.exports = router;