const LostFound = require('../models/LostFound');

// Get all lost/found entries
exports.getAllLostFound = async (req, res) => {
  try {
    const entries = await LostFound.find().populate('createdBy', 'name role isShadowBanned isActive');
    
    // Filter out entries from shadow banned or inactive users
    const activeEntries = entries.filter(entry => {
      const creator = entry.createdBy;
      return creator && !creator.isShadowBanned && creator.isActive !== false;
    });
    
    res.json(activeEntries);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Create a new lost/found entry (all roles)
exports.createLostFound = async (req, res) => {
  try {
    const {
      type,
      petName,
      petType,
      breed,
      lastSeenLocation,
      lastSeenDate,
      images,
      contact,
      note,
      adoptableOrForSale
    } = req.body;
    const entry = new LostFound({
      type,
      petName,
      petType,
      breed,
      lastSeenLocation,
      lastSeenDate,
      images,
      contact,
      note,
      adoptableOrForSale,
      createdBy: req.user.id,
    });
    await entry.save();
    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      const populated = await LostFound.findById(entry._id).populate('createdBy', 'name role');
      io.emit('lostfound-created', populated);
      io.emit('lostfound-updated');
    }
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: update their lost/found entry
exports.updateLostFound = async (req, res) => {
  try {
    const entry = await LostFound.findOneAndUpdate({ _id: req.params.id, createdBy: req.user.id }, req.body, { new: true });
    if (!entry) return res.status(404).json({ message: 'Entry not found or not authorized' });
    const io = req.app.get('io');
    if (io) {
      const populated = await LostFound.findById(entry._id).populate('createdBy', 'name role');
      io.emit('lostfound-updated', populated);
    }
    res.json(entry);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: delete their lost/found entry
exports.deleteLostFound = async (req, res) => {
  try {
    const entry = await LostFound.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
    if (!entry) return res.status(404).json({ message: 'Entry not found or not authorized' });
    const io = req.app.get('io');
    if (io) {
      io.emit('lostfound-deleted', { id: req.params.id });
      io.emit('lostfound-updated');
    }
    res.json({ message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete all lost/found entries (admin/seller only - for reset)
exports.deleteAllLostFound = async (req, res) => {
  try {
    const result = await LostFound.deleteMany({});
    const io = req.app.get('io');
    if (io) {
      io.emit('lostfound-updated');
    }
    res.json({ 
      success: true, 
      message: 'All lost/found entries deleted successfully',
      deletedCount: result.deletedCount 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
