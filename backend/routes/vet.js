const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

const upload = multer({ storage });
const { auth, role } = require('../middleware/auth');
const Vet = require('../models/Vet');
const User = require('../models/User');

// Get all vets with profile info
router.get('/', async (req, res) => {
  try {
    // Find all users with role 'vet' and join with Vet profile
    // Include stats (averageRating, reviewCount) for ratings display
    const vets = await Vet.find()
      .populate('user', 'name email contact isShadowBanned isActive');
    
    // Filter out shadow banned vets
    const activeVets = vets.filter(vet => {
      const user = vet.user;
      return user && !user.isShadowBanned && user.isActive !== false;
    });
    
    // Stats field is included by default, no need for .select('+stats')
    res.json(activeVets);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Reviews routes - must come before /:id route
router.get('/:id/reviews', async (req, res) => {
  try {
    const VetReview = require('../models/VetReview');
    const reviews = await VetReview.find({ vet: req.params.id })
      .populate('buyer', 'name email')
      .populate('appointment', 'petName date')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.post('/:id/reviews', auth, role(['buyer']), async (req, res) => {
  try {
    const VetReview = require('../models/VetReview');
    const { appointmentId, rating, comment } = req.body;
    
    if (!appointmentId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Appointment ID and rating (1-5) are required' });
    }
    
    // Check if review already exists for this appointment
    const existingReview = await VetReview.findOne({ appointment: appointmentId });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already rated this appointment' });
    }
    
    // Verify appointment belongs to buyer and is completed
    const Appointment = require('../models/Appointment');
    const appointment = await Appointment.findById(appointmentId)
      .populate('user', 'name email');
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    const appointmentUserId = appointment.user?._id?.toString() || appointment.user?.toString() || appointment.user;
    if (appointmentUserId !== req.user.id) {
      return res.status(403).json({ message: 'You can only rate your own appointments' });
    }
    if (appointment.status !== 'completed') {
      return res.status(400).json({ message: 'You can only rate completed appointments' });
    }
    
    const review = new VetReview({
      vet: req.params.id,
      buyer: req.user.id,
      appointment: appointmentId,
      rating,
      comment: comment || ''
    });
    await review.save();
    
    // Update vet stats
    const Vet = require('../models/Vet');
    const vet = await Vet.findById(req.params.id);
    if (vet) {
      const allReviews = await VetReview.find({ vet: req.params.id });
      const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
      vet.stats.averageRating = avgRating;
      vet.stats.reviewCount = allReviews.length;
      await vet.save();
      
      // Create notification for vet about new rating
      try {
        const Notification = require('../models/Notification');
        const vetUser = vet.user?._id || vet.user;
        const buyerName = appointment.user?.name || 'A customer';
        
        if (vetUser) {
          const vetNotification = new Notification({
            recipient: vetUser._id || vetUser,
            title: 'New Rating Received! ⭐',
            message: `${buyerName} has rated you ${rating} star${rating !== 1 ? 's' : ''} for your appointment. Your average rating is now ${avgRating.toFixed(1)}.`,
            type: 'rating',
            data: { 
              vetId: vet._id,
              rating: rating,
              averageRating: avgRating,
              reviewCount: allReviews.length,
              appointmentId: appointmentId
            }
          });
          await vetNotification.save();
          
          // Emit real-time notification to vet
          const io = req.app.get('io');
          if (io) {
            const vetUserId = vetUser._id || vetUser;
            io.to(`user-${vetUserId}`).emit('new-notification', {
              id: vetNotification._id,
              title: vetNotification.title,
              message: vetNotification.message,
              type: vetNotification.type,
              data: vetNotification.data,
              timestamp: vetNotification.createdAt,
              read: false
            });
          }
        }
      } catch (notifErr) {
        console.error('Failed to create rating notification for vet:', notifErr.message);
        // Don't fail the rating submission if notification fails
      }
      
      // Emit socket event to update vet cards in real-time
      const io = req.app.get('io');
      if (io) {
        io.emit('vet-rating-updated', {
          vetId: vet._id,
          averageRating: avgRating,
          reviewCount: allReviews.length
        });
        io.emit('vets-updated'); // General update for vet list
      }
    }
    
    const populatedReview = await VetReview.findById(review._id)
      .populate('buyer', 'name email')
      .populate('appointment', 'petName date');
    
    res.status(201).json(populatedReview);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You have already rated this appointment' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get a specific vet by ID
router.get('/:id', async (req, res) => {
  try {
    const vet = await Vet.findById(req.params.id).populate('user', 'name email isShadowBanned isActive');
    if (!vet) return res.status(404).json({ message: 'Vet not found' });
    
    // Check if vet is shadow banned or inactive
    const user = vet.user;
    if (user && (user.isShadowBanned || user.isActive === false)) {
      return res.status(404).json({ message: 'Vet not found' });
    }
    
    res.json(vet);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/:id', auth, role(['vet', 'admin']), upload.single('profilePhoto'), async (req, res) => {
  try {
    const vetId = req.params.id;
    const updates = req.body;
    const vet = await Vet.findById(vetId);
    if (!vet) {
      return res.status(404).json({ message: 'Vet not found' });
    }

    if (req.user.role === 'vet' && vet.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not allowed to update this profile' });
    }

    if (updates.fullName || updates.name || updates.userName) {
      const newName = updates.fullName || updates.name || updates.userName;
      try {
        const userUpdate = await User.findById(vet.user);
        if (userUpdate) {
          userUpdate.name = newName;
          await userUpdate.save();
        }
      } catch (err) {
        console.error('Failed to update linked user name for vet:', err.message);
      }
      vet.name = newName;
    }

    if (req.file) {
      updates.profilePhoto = `/uploads/${req.file.filename}`;
    }

    // Handle availableSlots - convert to Date objects if they're strings
    if (updates.availableSlots !== undefined) {
      if (Array.isArray(updates.availableSlots)) {
        updates.availableSlots = updates.availableSlots
          .map(slot => {
            if (slot instanceof Date) return slot;
            if (!slot) return null;
            const slotDate = new Date(slot);
            return isNaN(slotDate.getTime()) ? null : slotDate;
          })
          .filter(slot => slot !== null); // Remove invalid dates
      } else {
        updates.availableSlots = [];
      }
    }

    // Handle specialization array if it's a string (from FormData)
    if (updates.specialization && typeof updates.specialization === 'string') {
      try {
        updates.specialization = JSON.parse(updates.specialization);
      } catch (e) {
        // If parsing fails, treat as single value
        updates.specialization = [updates.specialization];
      }
    }

    // Only update fields that are provided (don't overwrite with undefined/null/empty strings)
    Object.keys(updates).forEach(key => {
      const value = updates[key];
      // Only update if value is not undefined, not null, and not empty string (unless it's an array)
      if (value !== undefined && value !== null && (Array.isArray(value) || value !== '')) {
        vet[key] = value;
      }
    });
    
    await vet.save();

    const populatedVet = await Vet.findById(vetId).populate('user', 'name email contact');

    const io = req.app.get('io');
    if (io) {
      io.emit('vets-updated', populatedVet);
    }

    res.json(populatedVet);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router; 