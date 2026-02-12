const Service = require('../models/Service');
const Booking = require('../models/Booking');

// Helper function to filter out booked slots and past slots
const filterAvailableSlots = (serviceObj) => {
  // Ensure availableSlots is always an array
  if (!serviceObj.availableSlots || !Array.isArray(serviceObj.availableSlots)) {
    serviceObj.availableSlots = [];
  }
  
  const bookedSlots = serviceObj.bookedSlots || [];
  const now = new Date();
  // Filter out booked slots and past slots
  serviceObj.availableSlots = serviceObj.availableSlots.filter(slot => {
    if (!slot) return false;
    const slotDate = new Date(slot);
    // Check if date is valid
    if (isNaN(slotDate.getTime())) return false;
    
    const slotTime = slotDate.getTime();
    const nowTime = now.getTime();
    
    // Exclude past slots (use < instead of <= to allow slots happening right now)
    if (slotTime < nowTime) {
      return false;
    }
    
    // Exclude booked slots (compare with tolerance for millisecond differences)
    return !bookedSlots.some(booked => {
      if (!booked) return false;
      const bookedDate = new Date(booked);
      if (isNaN(bookedDate.getTime())) return false;
      const bookedTime = bookedDate.getTime();
      // Use tolerance of 1 minute (60000ms) to account for timezone/formatting differences
      return Math.abs(bookedTime - slotTime) < 60000;
    });
  });
  
  // Don't expose bookedSlots to frontend
  delete serviceObj.bookedSlots;
  return serviceObj;
};

// Public: list all services (with available slots only)
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find().populate('provider', 'name role isShadowBanned isActive');
    
    // Filter out services from shadow banned or inactive providers
    const activeServices = services.filter(service => {
      const provider = service.provider;
      return provider && !provider.isShadowBanned && provider.isActive !== false;
    });
    
    // Return services with only available (not booked) slots
    const servicesWithAvailableSlots = activeServices.map(service => {
      const serviceObj = service.toObject();
      return filterAvailableSlots(serviceObj);
    });
    // Note: We return all services here, even if they have no available slots
    // The frontend will filter them based on user role (buyers see only services with slots)
    res.json(servicesWithAvailableSlots);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Public: get a single service by ID (with available slots only)
exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id).populate('provider', 'name role');
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    const serviceObj = service.toObject();
    const filteredService = filterAvailableSlots(serviceObj);
    res.json(filteredService);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: get my services (with filtered available slots for display)
exports.getMyServices = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.user.id })
      .populate('provider', 'name role')
      .sort({ createdAt: -1 });
    // Apply filtering to show only available (not booked) slots
    const servicesWithFilteredSlots = services.map(service => {
      const serviceObj = service.toObject();
      return filterAvailableSlots(serviceObj);
    });
    res.json(servicesWithFilteredSlots);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: get raw service data for editing (includes all slots, not filtered)
exports.getServiceForEdit = async (req, res) => {
  try {
    const service = await Service.findOne({ 
      _id: req.params.id, 
      provider: req.user.id 
    }).populate('provider', 'name role');
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found or not authorized' });
    }
    
    // Return raw service data without filtering slots (for editing)
    res.json(service);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: create service
exports.createService = async (req, res) => {
  try {
    const { name, description, price, location, availableSlots, images } = req.body;
    if (!name || price === undefined || price === null || Number.isNaN(Number(price))) {
      return res.status(400).json({ message: 'Name and valid price are required' });
    }
    // Convert slot strings to Date objects
    const slots = Array.isArray(availableSlots) && availableSlots.length > 0
      ? availableSlots.map(slot => {
          if (!slot) return null;
          const slotDate = new Date(slot);
          return isNaN(slotDate.getTime()) ? null : slotDate;
        }).filter(slot => slot !== null)
      : [];
    
    // Only auto-generate slots if NO slots were provided at all (empty array or undefined)
    // If slots were provided but all invalid, don't auto-generate - use empty array
    let finalSlots = slots;
    if (availableSlots === undefined || (Array.isArray(availableSlots) && availableSlots.length === 0)) {
      // Only auto-generate if no slots were provided in the request
      const now = new Date();
      // Generate 6 slots over the next 7 days (one slot per day, starting tomorrow)
      finalSlots = Array.from({ length: 6 }).map((_, i) => {
        const daysFromNow = i + 1;
        const slotDate = new Date(now);
        slotDate.setDate(slotDate.getDate() + daysFromNow);
        slotDate.setHours(10, 0, 0, 0); // Set to 10 AM
        return slotDate;
      });
    }
    // If slots were provided (even if some are invalid), use only the valid ones

    const service = new Service({
      name,
      description,
      price: Number(price),
      location,
      availableSlots: finalSlots,
      bookedSlots: [], // Initialize empty
      images: Array.isArray(images) ? images : (images ? [images] : []),
      provider: req.user.id,
    });
    await service.save();
    const populated = await Service.findById(service._id).populate('provider', 'name role');
    // Apply filtering to show only available slots (consistent with getAllServices)
    const serviceObj = populated.toObject();
    const filteredService = filterAvailableSlots(serviceObj);
    const io = req.app.get('io');
    if (io) io.emit('services-updated');
    res.status(201).json(filteredService);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: update service (own only)
exports.updateService = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.price !== undefined) {
      payload.price = Number(payload.price);
      if (Number.isNaN(payload.price)) delete payload.price;
    }
    // Handle images array
    if (payload.images !== undefined) {
      payload.images = Array.isArray(payload.images) ? payload.images : (payload.images ? [payload.images] : []);
    }
    // Handle availableSlots - convert to Date objects if they're strings, filter out invalid dates
    if (payload.availableSlots !== undefined) {
      if (Array.isArray(payload.availableSlots)) {
        payload.availableSlots = payload.availableSlots
          .map(slot => {
            if (slot instanceof Date) return slot;
            if (!slot) return null;
            const slotDate = new Date(slot);
            return isNaN(slotDate.getTime()) ? null : slotDate;
          })
          .filter(slot => slot !== null); // Remove invalid dates
      } else {
        payload.availableSlots = [];
      }
    }
    
    // Don't overwrite bookedSlots when updating - preserve existing booked slots
    const existingService = await Service.findOne({ _id: req.params.id, provider: req.user.id });
    if (!existingService) {
      return res.status(404).json({ message: 'Service not found or not authorized' });
    }
    
    // Preserve bookedSlots - only update availableSlots, not bookedSlots
    const updatePayload = { ...payload };
    // Don't include bookedSlots in update (preserve existing)
    delete updatePayload.bookedSlots;
    
    const service = await Service.findOneAndUpdate(
      { _id: req.params.id, provider: req.user.id },
      { $set: updatePayload },
      { new: true }
    ).populate('provider', 'name role');
    if (!service) return res.status(404).json({ message: 'Service not found or not authorized' });
    // Apply filtering to show only available slots (consistent with getAllServices)
    const serviceObj = service.toObject();
    const filteredService = filterAvailableSlots(serviceObj);
    const io = req.app.get('io');
    if (io) io.emit('services-updated');
    res.json(filteredService);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller: delete service (own only)
exports.deleteService = async (req, res) => {
  try {
    const deleted = await Service.findOneAndDelete({ _id: req.params.id, provider: req.user.id });
    if (!deleted) return res.status(404).json({ message: 'Service not found or not authorized' });
    const io = req.app.get('io');
    if (io) io.emit('services-updated');
    res.json({ message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Buyer: book a service by picking a slot
exports.bookService = async (req, res) => {
  try {
    const { date, notes } = req.body;
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    if (!date) return res.status(400).json({ message: 'date is required' });
    
    const bookingDate = new Date(date);
    const bookingTime = bookingDate.getTime();
    
    // Check if slot is already booked (with tolerance for millisecond differences)
    const bookedSlots = service.bookedSlots || [];
    const isAlreadyBooked = bookedSlots.some(slot => {
      const slotTime = new Date(slot).getTime();
      return Math.abs(slotTime - bookingTime) < 60000; // Within 1 minute
    });
    
    if (isAlreadyBooked) {
      return res.status(400).json({ message: 'This slot is already booked' });
    }
    
    // Check if slot exists in available slots (only if slots were defined)
    const availableSlots = service.availableSlots || [];
    const hasDefinedSlots = availableSlots.length > 0;
    const slotExists = availableSlots.some(slot => {
      const slotTime = new Date(slot).getTime();
      return Math.abs(slotTime - bookingTime) < 60000; // Within 1 minute
    });
    
    if (hasDefinedSlots && !slotExists) {
      return res.status(400).json({ message: 'This slot is not available' });
    }
    
    // Create booking
    const booking = new Booking({
      user: req.user.id,
      provider: service.provider,
      service: service._id,
      serviceType: service.name,
      date: bookingDate,
      notes,
    });
    await booking.save();
    
    // Mark slot as booked, and if it existed as available, keep it booked
    service.bookedSlots = [...bookedSlots, bookingDate];
    await service.save();
    
    // Notify seller via WebSocket
    const io = req.app.get('io');
    if (io) {
      // Emit to seller's room
      io.to(`seller-${service.provider}`).emit('new-booking', {
        booking: await Booking.findById(booking._id).populate('user', 'name email'),
        service: service.name,
        message: `New booking for ${service.name} on ${bookingDate.toLocaleString()}`
      });
      // General updates - emit services-updated first so both buyers and sellers see updated slots
      io.emit('services-updated');
      io.emit('bookings-updated');
    }
    
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get bookings for a user (buyer)
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('service', 'name price location provider')
      .populate('provider', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    
    res.json(bookings);
  } catch (err) {
    console.error('Get my bookings error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get bookings for a provider (seller)
exports.getProviderBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ provider: req.user.id })
      .populate('user', 'name email')
      .populate('service', 'name price location')
      .sort({ createdAt: -1 })
      .lean();
    
    res.json(bookings);
  } catch (err) {
    console.error('Get provider bookings error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update booking status (seller/provider can update their bookings)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId, status } = req.body;
    
    if (!bookingId || !status) {
      return res.status(400).json({ message: 'Booking ID and status are required' });
    }
    
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be one of: pending, confirmed, completed, cancelled' });
    }
    
    const booking = await Booking.findById(bookingId).populate('service');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user is the provider (seller) of this service
    const providerId = booking.provider?.toString ? booking.provider.toString() : booking.provider;
    if (providerId !== req.user.id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to update this booking' });
    }
    
    const oldStatus = booking.status;
    booking.status = status;
    await booking.save();
    
    // If booking is completed or cancelled, free up the slot
    if ((status === 'completed' || status === 'cancelled') && oldStatus !== 'completed' && oldStatus !== 'cancelled') {
      try {
        const service = await Service.findById(booking.service._id || booking.service);
        if (service && booking.date) {
          const bookedSlots = service.bookedSlots || [];
          const bookingTime = new Date(booking.date).getTime();
          
          // Remove the slot from bookedSlots
          service.bookedSlots = bookedSlots.filter(slot => {
            const slotTime = new Date(slot).getTime();
            return Math.abs(slotTime - bookingTime) >= 60000; // Keep slots that don't match (within 1 minute tolerance)
          });
          
          await service.save();
          
          // Emit real-time update
          const io = req.app.get('io');
          if (io) {
            io.emit('services-updated');
            io.emit('bookings-updated');
          }
        }
      } catch (err) {
        console.error('Error freeing service slot on booking status update:', err);
        // Don't fail the booking update if slot freeing fails
      }
    }
    
    // Populate booking for response
    await booking.populate('user', 'name email');
    await booking.populate('service', 'name price location');
    
    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.to(`seller-${booking.provider}`).emit('booking-status-updated', {
        bookingId: booking._id,
        status: booking.status,
        booking
      });
      io.emit('bookings-updated');
    }
    
    res.json(booking);
  } catch (err) {
    console.error('Update booking status error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


