const Pet = require('../models/Pet');
const PetInquiry = require('../models/PetInquiry');

exports.getAllPets = async (req, res) => {
  try {
    // Get all pets
    let pets = await Pet.find().populate('listedBy', 'name role isShadowBanned isActive').sort({ createdAt: -1 });
    
    // Get IDs of pets with completed or contacted inquiries (booked/sold)
    const bookedOrSoldPetIds = await PetInquiry.distinct('pet', {
      status: { $in: ['completed', 'contacted'] }
    });
    
    // Filter out pets that are sold/adopted, have booked/completed inquiries, from shadow banned sellers, or are appointment pets
    pets = pets.filter(pet => {
      // Exclude pets created through appointments (these should not appear in listings)
      if (pet.isAppointmentPet === true) {
        return false;
      }
      
      // Exclude pets from shadow banned or inactive sellers
      const seller = pet.listedBy;
      if (seller && (seller.isShadowBanned || seller.isActive === false)) {
        return false;
      }
      
      // Exclude pets with status 'sold' or 'adopted'
      if (pet.status === 'sold' || pet.status === 'adopted') {
        return false;
      }
      
      // Exclude pets with completed or contacted inquiries
      const petId = pet._id.toString();
      if (bookedOrSoldPetIds.some(id => id.toString() === petId)) {
        return false;
      }
      
      return true;
    });
    
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getSellerPets = async (req, res) => {
  try {
    // Ensure we're using the correct user ID format
    const sellerId = req.user.id || req.user._id;
    if (!sellerId) {
      return res.status(401).json({ message: 'User ID not found' });
    }

    // Get all pets for this seller - use ObjectId for proper comparison
    const mongoose = require('mongoose');
    const sellerObjectId = mongoose.Types.ObjectId.isValid(sellerId) 
      ? new mongoose.Types.ObjectId(sellerId) 
      : sellerId;
    
    let pets = await Pet.find({ listedBy: sellerObjectId }).populate('listedBy', 'name role').sort({ createdAt: -1 });
    
    // Get IDs of pets with completed inquiries (sold/adopted)
    // Only 'completed' status means the pet is actually sold/adopted
    const completedInquiryPetIds = await PetInquiry.distinct('pet', {
      seller: sellerObjectId,
      status: 'completed',
      orderType: { $in: ['pet', 'adoption'] }
    });
    
    // Filter out pets that are sold/adopted, have completed inquiries, or are appointment pets (show only available pets for sale)
    pets = pets.filter(pet => {
      // Exclude pets created through appointments (these should not appear in listings)
      if (pet.isAppointmentPet === true) {
        return false;
      }
      
      const petStatus = (pet.status || '').toLowerCase();
      const petId = pet._id.toString();
      
      // Exclude pets with status 'sold' or 'adopted' (case-insensitive)
      if (petStatus === 'sold' || petStatus === 'adopted') {
        return false;
      }
      
      // Exclude pets with completed inquiries (these are sold/adopted)
      if (completedInquiryPetIds.some(id => id.toString() === petId)) {
        return false;
      }
      
      // Only show pets that are available (status is 'available' or null/undefined)
      return petStatus === 'available' || !petStatus;
    });
    
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getSellerSoldPets = async (req, res) => {
  try {
    // Ensure we're using the correct user ID format
    const sellerId = req.user.id || req.user._id;
    if (!sellerId) {
      return res.status(401).json({ message: 'User ID not found' });
    }

    // Get all pets for this seller - use ObjectId for proper comparison
    const mongoose = require('mongoose');
    const sellerObjectId = mongoose.Types.ObjectId.isValid(sellerId) 
      ? new mongoose.Types.ObjectId(sellerId) 
      : sellerId;

    // Get sold/adopted pets and pets with completed inquiries
    const bookedOrSoldPetIds = await PetInquiry.distinct('pet', {
      seller: sellerObjectId,
      status: { $in: ['completed', 'contacted'] }
    });
    
    // Get pets that are sold/adopted or have booked/completed inquiries
    const soldPets = await Pet.find({
      listedBy: sellerObjectId,
      $or: [
        { status: { $in: ['sold', 'adopted'] } },
        { _id: { $in: bookedOrSoldPetIds } }
      ]
    }).populate('listedBy', 'name role').sort({ createdAt: -1 });
    
    res.json(soldPets);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getPetById = async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id).populate('listedBy', 'name role');
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    res.json(pet);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createPet = async (req, res) => {
  try {
    // Defensive: log incoming payload for debugging
    console.log('POST /api/pets payload:', req.body);
    // Ensure price is a number if present
    const payload = { ...req.body };
    if (payload.price !== undefined && payload.price !== null && payload.price !== '') {
      payload.price = Number(payload.price);
      if (isNaN(payload.price)) delete payload.price;
    }
    // Optionally, ensure age is a string
    if (payload.age !== undefined && payload.age !== null) {
      payload.age = String(payload.age);
    }
    // Defensive: ensure required fields
    if (!payload.name || !payload.type) {
      return res.status(400).json({ message: 'Missing required fields: name and type are required.' });
    }
    // Defensive: ensure images is always an array of strings
    if (payload.images) {
      if (Array.isArray(payload.images)) {
        payload.images = payload.images.map(String);
      } else if (typeof payload.images === 'string') {
        // Try to parse as JSON array, else wrap as array
        try {
          const parsed = JSON.parse(payload.images);
          payload.images = Array.isArray(parsed) ? parsed.map(String) : [String(payload.images)];
        } catch {
          payload.images = [String(payload.images)];
        }
      } else {
        payload.images = [String(payload.images)];
      }
    } else {
      payload.images = [];
    }

    // Defensive: ensure price is a number or undefined
    if (payload.price !== undefined && payload.price !== null && payload.price !== '') {
      const priceNum = Number(payload.price);
      if (!isNaN(priceNum)) {
        payload.price = priceNum;
      } else {
        delete payload.price;
      }
    }
    // Ensure we're using the correct user ID format
    const sellerId = req.user.id || req.user._id;
    if (!sellerId) {
      return res.status(401).json({ message: 'User ID not found' });
    }

    const mongoose = require('mongoose');
    const sellerObjectId = mongoose.Types.ObjectId.isValid(sellerId) 
      ? new mongoose.Types.ObjectId(sellerId) 
      : sellerId;

    let pet;
    try {
      pet = new Pet({
        ...payload,
        listedBy: sellerObjectId,
      });
      await pet.save();
    } catch (err) {
      console.error('Mongoose validation error:', err);
      
      // Provide detailed error messages
      let errorMessage = 'Validation error';
      if (err.errors) {
        const errorFields = Object.keys(err.errors);
        if (errorFields.length > 0) {
          const firstError = err.errors[errorFields[0]];
          errorMessage = firstError.message || `Invalid value for ${errorFields[0]}`;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      return res.status(400).json({ 
        message: errorMessage, 
        error: err.message,
        details: err.errors ? Object.keys(err.errors).map(key => ({
          field: key,
          message: err.errors[key].message
        })) : []
      });
    }
    // Populate and emit real-time update
    const populatedPet = await Pet.findById(pet._id).populate('listedBy', 'name role');
    const io = req.app.get('io');
    if (io) {
      io.emit('pet-created', populatedPet);
      io.emit('pets-updated');
    }

    // Create notification for pet listing
    try {
      const Notification = require('../models/Notification');
      const User = require('../models/User');
      const seller = await User.findById(req.user.id).select('name');
      
      // Notification for seller (owner)
      const sellerNotification = new Notification({
        recipient: req.user.id,
        title: 'Pet Listing Created',
        message: `Your ${pet.type === 'adoption' ? 'adoption' : 'sale'} listing for ${pet.name} has been created successfully.`,
        type: 'pet',
        data: { petId: pet._id, petName: pet.name, petType: pet.type }
      });
      await sellerNotification.save();
      
      // Emit notification to seller
      if (io) {
        io.to(`user-${req.user.id}`).emit('new-notification', {
          id: sellerNotification._id,
          title: sellerNotification.title,
          message: sellerNotification.message,
          type: sellerNotification.type,
          data: sellerNotification.data,
          timestamp: sellerNotification.createdAt,
          read: false
        });
      }

      // If pet is for adoption, notify all buyers about the new adoption pet
      if (pet.type === 'adoption') {
        try {
          // Get all buyers
          const buyers = await User.find({ role: 'buyer' }).select('_id');
          
          if (buyers.length > 0) {
            // Create notifications for all buyers
            const buyerNotifications = buyers.map(buyer => ({
              recipient: buyer._id,
              sender: req.user.id,
              title: 'New Pet Available for Adoption',
              message: `${pet.name} (${pet.breed || 'Mixed breed'}) is now available for adoption!`,
              type: 'pet',
              data: { 
                petId: pet._id, 
                petName: pet.name, 
                petType: pet.type,
                breed: pet.breed,
                age: pet.age,
                species: pet.species,
                images: pet.images || []
              },
              read: false
            }));

            // Bulk insert notifications
            const createdNotifications = await Notification.insertMany(buyerNotifications);
            
            // Emit real-time notifications to all buyers
            if (io) {
              createdNotifications.forEach(notification => {
                io.to(`user-${notification.recipient}`).emit('new-notification', {
                  id: notification._id,
                  title: notification.title,
                  message: notification.message,
                  type: notification.type,
                  data: notification.data,
                  timestamp: notification.createdAt,
                  read: false
                });
              });
            }
            
            console.log(`Sent adoption notifications to ${buyers.length} buyers`);
          }
        } catch (err) {
          console.error('Failed to send adoption notifications to buyers:', err.message);
          // Don't fail the pet creation if notification fails
        }
      }
    } catch (err) {
      console.error('Failed to create pet notification:', err.message);
    }

    res.status(201).json(pet);
  } catch (err) {
    console.error('Error in createPet:', err);
    res.status(500).json({ message: 'Server error', error: err.message, stack: err.stack });
  }
};

exports.updatePet = async (req, res) => {
  try {
    const pet = await Pet.findOneAndUpdate(
      { _id: req.params.id, listedBy: req.user.id },
      req.body,
      { new: true }
    );
    if (!pet) return res.status(404).json({ message: 'Pet not found or not authorized' });
    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      const populated = await Pet.findById(pet._id).populate('listedBy', 'name role');
      io.emit('pet-updated', populated);
      io.emit('pets-updated');
    }
    res.json(pet);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deletePet = async (req, res) => {
  try {
    const petId = req.params.id;
    const userId = req.user.id;
    
    console.log(`[DELETE PET] Attempting to delete pet: ${petId} by user: ${userId}`);
    
    // First check if pet exists
    const pet = await Pet.findById(petId);
    if (!pet) {
      console.log(`[DELETE PET] Pet not found: ${petId}`);
      return res.status(404).json({ message: 'Pet not found' });
    }
    
    // Check if user is authorized (pet belongs to this seller)
    const petListedBy = pet.listedBy?.toString ? pet.listedBy.toString() : pet.listedBy;
    const userStr = userId.toString ? userId.toString() : userId;
    
    console.log(`[DELETE PET] Pet listedBy: ${petListedBy}, User ID: ${userStr}`);
    
    if (petListedBy !== userStr) {
      console.log(`[DELETE PET] Unauthorized delete attempt for pet: ${petId}`);
      return res.status(403).json({ message: 'You are not authorized to delete this pet' });
    }
    
    // Delete the pet from database
    const deleteResult = await Pet.findByIdAndDelete(petId);
    
    if (!deleteResult) {
      console.log(`[DELETE PET] Failed to delete pet: ${petId}`);
      return res.status(500).json({ message: 'Failed to delete pet from database' });
    }
    
    console.log(`[DELETE PET] Successfully deleted pet: ${petId}`);
    
    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('pet-deleted', { id: petId });
      io.emit('pets-updated');
      console.log(`[DELETE PET] Emitted socket events for pet deletion: ${petId}`);
    }
    
    res.json({ message: 'Pet deleted successfully', deletedPetId: petId });
  } catch (err) {
    console.error('[DELETE PET] Error deleting pet:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}; 