const AdoptionPet = require('../models/AdoptionPet');

exports.getAllPets = async (req, res) => {
  try {
    const pets = await AdoptionPet.find({ status: 'Available' })
      .populate('owner', 'name email phone isShadowBanned isActive')
      .sort('-createdAt');
    
    // Filter out pets from shadow banned or inactive owners
    const activePets = pets.filter(pet => {
      const owner = pet.owner;
      return owner && !owner.isShadowBanned && owner.isActive !== false;
    });
    
    res.json(activePets);
  } catch (err) {
    console.error('Error fetching adoption pets:', err);
    res.status(500).json({ message: 'Error fetching pets' });
  }
};

exports.getPetById = async (req, res) => {
  try {
    const pet = await AdoptionPet.findById(req.params.id)
      .populate('owner', 'name email phone isShadowBanned isActive');
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    
    // Check if owner is shadow banned or inactive
    const owner = pet.owner;
    if (owner && (owner.isShadowBanned || owner.isActive === false)) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    
    res.json(pet);
  } catch (err) {
    console.error('Error fetching pet:', err);
    res.status(500).json({ message: 'Error fetching pet' });
  }
};

exports.createPet = async (req, res) => {
  try {
    const newPet = new AdoptionPet({
      ...req.body,
      owner: req.user._id,
    });
    await newPet.save();
    res.status(201).json(newPet);
  } catch (err) {
    console.error('Error creating pet:', err);
    res.status(500).json({ message: 'Error creating pet' });
  }
};

exports.updatePet = async (req, res) => {
  try {
    const pet = await AdoptionPet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    if (pet.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    Object.assign(pet, req.body);
    await pet.save();
    res.json(pet);
  } catch (err) {
    console.error('Error updating pet:', err);
    res.status(500).json({ message: 'Error updating pet' });
  }
};

exports.deletePet = async (req, res) => {
  try {
    const pet = await AdoptionPet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    if (pet.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await pet.deleteOne();
    res.json({ message: 'Pet deleted' });
  } catch (err) {
    console.error('Error deleting pet:', err);
    res.status(500).json({ message: 'Error deleting pet' });
  }
};

exports.requestAdoption = async (req, res) => {
  try {
    const pet = await AdoptionPet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }
    if (pet.status !== 'Available') {
      return res.status(400).json({ message: 'Pet is not available for adoption' });
    }
    
    pet.status = 'Pending';
    await pet.save();
    
    // TODO: Create adoption request record
    // TODO: Send notification to pet owner
    
    res.json({ message: 'Adoption request submitted' });
  } catch (err) {
    console.error('Error requesting adoption:', err);
    res.status(500).json({ message: 'Error requesting adoption' });
  }
};