const Appointment = require('../models/Appointment');
const Vet = require('../models/Vet');
const User = require('../models/User');

exports.bookAppointment = async (req, res) => {
  try {
    const { vetId, userId, petName, petType, petCategory, date, contact, notes, fee } = req.body;
    console.log('Creating appointment with:', { vetId, userId, petName, date, contact, notes });

    const vet = await Vet.findById(vetId).select('consultationFee user');
    if (!vet) {
      return res.status(404).json({ message: 'Vet not found' });
    }
    
    if (!date) {
      return res.status(400).json({ message: 'date is required' });
    }
    
    const appointment = new Appointment({
      vet: vetId,
      user: userId,
      petName,
      petType,
      petCategory,
      date: new Date(date),
      contact,
      notes,
      fee: fee ?? vet.consultationFee ?? 0,
      status: 'pending', // Set initial status to pending
    });
    await appointment.save();
    console.log('Appointment saved:', {
      _id: appointment._id,
      vet: appointment.vet,
      user: appointment.user,
      status: appointment.status,
      date: appointment.date
    });
    
    // Populate the appointment with user and vet details
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('vet', 'fullName specialty clinicName')
      .populate('user', 'name email');
    console.log('Populated appointment:', populatedAppointment);
    
    // Create notifications for both user and vet
    try {
      const Notification = require('../models/Notification');
      const User = require('../models/User');
      
      // Get user and vet names
      const user = await User.findById(userId).select('name');
      const vet = await User.findById(vetId).select('name');
      
      // Notification for user (request sent)
      const userNotification = new Notification({
        recipient: userId,
        title: 'Appointment Request Sent',
        message: `Your appointment request with ${vet?.name || 'the veterinarian'} has been sent. Waiting for vet confirmation.`,
        type: 'appointment',
        data: { appointmentId: appointment._id, vetId, date, petName, status: 'pending' }
      });
      await userNotification.save();
      
      // Notification for vet (new inquiry/request)
      const vetUser = await Vet.findById(vetId).populate('user', 'name email');
      const vetNotification = new Notification({
        recipient: vetUser?.user?._id || vetId,
        title: 'New Appointment Request',
        message: `${user?.name || 'A buyer'} has requested an appointment for ${petName} on ${new Date(date).toLocaleString()}. Please confirm or reject.`,
        type: 'appointment',
        data: { appointmentId: appointment._id, userId, date, petName, status: 'pending' }
      });
      await vetNotification.save();
      
      // Emit real-time notifications
      const io = req.app.get('io');
      if (io) {
        // Notify user (request sent)
        io.to(`user-${userId}`).emit('new-notification', {
          id: userNotification._id,
          title: userNotification.title,
          message: userNotification.message,
          type: userNotification.type,
          data: userNotification.data,
          timestamp: userNotification.createdAt,
          read: false
        });
        
        // Notify vet (new request)
        const vetUserId = vetUser?.user?._id || vetId;
        io.to(`user-${vetUserId}`).emit('new-notification', {
          id: vetNotification._id,
          title: vetNotification.title,
          message: vetNotification.message,
          type: vetNotification.type,
          data: vetNotification.data,
          timestamp: vetNotification.createdAt,
          read: false
        });
        
        // Emit to specific vet room
        io.to(`vet-${vetId}`).emit('new-appointment', populatedAppointment);
        // Emit to specific user room (request sent)
        io.to(`user-${userId}`).emit('appointment-request-sent', populatedAppointment);
        // Also emit general update
        io.emit('appointments-updated');
      }
    } catch (err) {
      console.error('Failed to create appointment notifications:', err.message);
    }
    
    res.status(201).json(appointment);
  } catch (err) {
    console.error('Appointment creation error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getUserAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.params.userId })
      .populate({
        path: 'vet',
        select: 'specialty location timings profile',
        populate: {
          path: 'user',
          select: 'name email'
        }
      })
      .sort({ date: 1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getVetAppointments = async (req, res) => {
  try {
    const vetId = req.params.vetId;
    console.log('Fetching appointments for vet:', vetId);
    const appointments = await Appointment.find({ vet: vetId })
      .populate('user', 'name email profile')
      .sort({ createdAt: -1 }); // Sort by creation date (newest first)
    console.log('Found appointments:', appointments.length);
    res.json(appointments);
  } catch (err) {
    console.error('Error fetching vet appointments:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { appointmentId, status, notes } = req.body;
    
    // Determine who is cancelling - if user is vet, mark as vet-cancelled
    const updateData = { status, notes: notes ?? undefined };
    if (status?.toLowerCase() === 'cancelled') {
      // Check if the user is the vet (by role or by vet user ID)
      const appointment = await Appointment.findById(appointmentId).populate('vet', 'user');
      if (appointment) {
        const vetUserId = appointment.vet?.user?._id || appointment.vet?.user;
        const isVet = (req.user?.role === 'vet') || 
                     (vetUserId && vetUserId.toString() === req.user?.id?.toString());
        updateData.cancelledBy = isVet ? 'vet' : 'buyer';
      } else {
        // If appointment not found yet, check user role
        updateData.cancelledBy = req.user?.role === 'vet' ? 'vet' : 'buyer';
      }
    }
    
    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      updateData,
      { new: true }
    ).populate('vet', 'fullName specialty clinicName user')
     .populate('user', 'name email');
     
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Update vet stats when appointment is completed
    if (status.toLowerCase() === 'completed') {
      try {
        const Vet = require('../models/Vet');
        const vetId = appointment.vet?._id || appointment.vet;
        if (vetId) {
          const vet = await Vet.findById(vetId);
          if (vet) {
            // Increment total consultations (historical record)
            vet.stats.totalConsultations = (vet.stats.totalConsultations || 0) + 1;
            
            // Update lifetime earnings
            const appointmentFee = appointment.fee || vet.consultationFee || 0;
            vet.stats.lifetimeEarnings = (vet.stats.lifetimeEarnings || 0) + appointmentFee;
            
            // Update monthly earnings if appointment is this month
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const apptDate = new Date(appointment.date);
            if (apptDate >= startOfMonth) {
              vet.stats.monthlyEarnings = (vet.stats.monthlyEarnings || 0) + appointmentFee;
            }
            
            await vet.save();
          }
        }
      } catch (statsErr) {
        console.error('Failed to update vet stats on completion:', statsErr.message);
        // Don't fail the appointment update if stats update fails
      }
    }
    
    // Send notification to buyer for ALL status changes
      try {
        const Notification = require('../models/Notification');
        const vetName = appointment.vet?.fullName || appointment.vet?.user?.name || 'the veterinarian';
      const buyerName = appointment.user?.name || 'Customer';
        const appointmentDate = new Date(appointment.date).toLocaleString();
        
      let notificationTitle = '';
      let notificationMessage = '';
      
      // Determine notification message based on status
      switch (status.toLowerCase()) {
        case 'contacted':
          notificationTitle = 'Vet Has Contacted You';
          notificationMessage = `${vetName} has contacted you regarding your appointment request for ${appointment.petName} on ${appointmentDate}.`;
          break;
        case 'confirmed':
          notificationTitle = 'Appointment Confirmed!';
          notificationMessage = `Your appointment with ${vetName} for ${appointment.petName} on ${appointmentDate} has been confirmed.`;
          break;
        case 'completed':
          notificationTitle = 'Appointment Completed';
          notificationMessage = `Your appointment with ${vetName} for ${appointment.petName} has been marked as completed. Please rate your experience in the Appointments section.`;
          break;
        case 'cancelled':
          notificationTitle = 'Appointment Cancelled';
          notificationMessage = `Your appointment with ${vetName} for ${appointment.petName} has been cancelled.`;
          break;
        case 'rescheduled':
          notificationTitle = 'Appointment Rescheduled';
          notificationMessage = `Your appointment with ${vetName} for ${appointment.petName} has been rescheduled to ${appointmentDate}.`;
          break;
        default:
          notificationTitle = 'Appointment Status Updated';
          notificationMessage = `Your appointment with ${vetName} for ${appointment.petName} status has been updated to ${status}.`;
      }
      
      // Create notification for buyer
        const buyerNotification = new Notification({
          recipient: appointment.user._id,
        title: notificationTitle,
        message: notificationMessage,
        type: 'appointment',
        data: { 
          appointmentId: appointment._id, 
          vetId: appointment.vet._id || appointment.vet, 
          date: appointment.date, 
          petName: appointment.petName,
          status: status
        }
      });
      await buyerNotification.save();
      
      // Create notification for vet (status update acknowledgment)
      const vetUser = appointment.vet?.user?._id || appointment.vet?.user || appointment.vet;
      if (vetUser && status !== 'pending') {
        const vetNotification = new Notification({
          recipient: vetUser._id || vetUser,
          title: 'Status Updated',
          message: `You updated the appointment status for ${buyerName}'s appointment (${appointment.petName}) to ${status}.`,
          type: 'appointment',
          data: { 
            appointmentId: appointment._id, 
            userId: appointment.user._id, 
            date: appointment.date, 
            petName: appointment.petName,
            status: status
          }
        });
        await vetNotification.save();
      }
        
      // Emit real-time notifications
        const io = req.app.get('io');
        if (io) {
        // Notify buyer
          io.to(`user-${appointment.user._id}`).emit('new-notification', {
            id: buyerNotification._id,
            title: buyerNotification.title,
            message: buyerNotification.message,
            type: buyerNotification.type,
            data: buyerNotification.data,
            timestamp: buyerNotification.createdAt,
            read: false
          });
          
        // Notify vet if notification was created
        if (vetUser && vetNotification) {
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
        
        // Emit appointment status updated event
        io.to(`user-${appointment.user._id}`).emit('appointment-status-updated', {
          appointmentId,
          status,
          appointment
        });
        
        // Emit appointment confirmed event if status is confirmed
        if (status === 'confirmed') {
          io.to(`user-${appointment.user._id}`).emit('appointment-confirmed', appointment);
        }
        
        // Emit inquiry update event so buyer inquiries refresh
        io.to(`user-${appointment.user._id}`).emit('inquiry_update', {
          type: 'appointment',
          appointmentId: appointment._id,
          status: status
        });
        // Also emit inquiry-status-updated for consistency with other inquiry updates
        io.to(`user-${appointment.user._id}`).emit('inquiry-status-updated', {
          type: 'appointment',
          appointmentId: appointment._id,
          status: status
        });
      }
    } catch (err) {
      console.error('Failed to create status update notification:', err.message);
    }
    
    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      // Notify both user and vet
      io.to(`user-${appointment.user._id}`).to(`vet-${appointment.vet._id || appointment.vet}`).emit('appointment-status-updated', {
        appointmentId,
        status,
        appointment
      });
      // Emit general update
      io.emit('appointments-updated');
    }
    
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.rescheduleAppointment = async (req, res) => {
  try {
    const { appointmentId, date, notes } = req.body;
    if (!appointmentId || !date) {
      return res.status(400).json({ message: 'Appointment ID and new date are required' });
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate('vet', 'fullName specialty clinicName')
      .populate('user', 'name email');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.date = new Date(date);
    if (notes !== undefined) {
      appointment.notes = notes;
    }
    appointment.status = 'rescheduled';
    await appointment.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`user-${appointment.user._id}`)
        .to(`vet-${appointment.vet?._id || appointment.vet}`)
        .emit('appointment-rescheduled', {
          appointmentId: appointment._id,
          date: appointment.date,
          notes: appointment.notes,
          status: appointment.status,
        });
      io.emit('appointments-updated');
    }

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    console.log('Cancelling appointment:', appointmentId);
    
    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      appointmentId,
      { status: 'cancelled', cancelledBy: 'buyer' }, // Buyer cancels via this endpoint
      { new: true }
    ).populate('vet', 'fullName specialty clinicName')
     .populate('user', 'name email');
     
    if (!appointment) {
      console.log('Appointment not found:', appointmentId);
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    // Get user and vet IDs safely
    const userId = appointment.user?._id || appointment.user;
    const vetId = appointment.vet?._id || appointment.vet;
    
    console.log('Appointment cancelled:', {
      appointmentId,
      userId: userId?.toString(),
      vetId: vetId?.toString(),
      status: appointment.status
    });
    
    // Emit real-time update
    try {
      const io = req.app.get('io');
      if (io) {
        // Notify both user and vet
        if (userId) {
          io.to(`user-${userId}`).emit('appointment-cancelled', {
            appointmentId,
            appointment
          });
        }
        if (vetId) {
          io.to(`vet-${vetId}`).emit('appointment-cancelled', {
            appointmentId,
            appointment
          });
        }
        // Emit general update
        io.emit('appointments-updated');
      }
    } catch (emitErr) {
      console.error('Error emitting socket event:', emitErr);
      // Don't fail the request if socket emit fails
    }
    
    res.json({ message: 'Appointment cancelled', appointment });
  } catch (err) {
    console.error('Error cancelling appointment:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const appointmentId = req.params.appointmentId;
    console.log('Deleting appointment:', appointmentId);
    
    if (!appointmentId) {
      return res.status(400).json({ message: 'Appointment ID is required' });
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate('vet', 'fullName specialty clinicName user')
      .populate('user', 'name email');
     
    if (!appointment) {
      console.log('Appointment not found:', appointmentId);
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Allow deletion of all appointments regardless of status
    // Both buyer and vet can delete appointments at any time

    // Get user and vet IDs safely
    const userId = appointment.user?._id || appointment.user;
    const vetId = appointment.vet?._id || appointment.vet;
    
    console.log('Deleting appointment:', {
      appointmentId,
      userId: userId?.toString(),
      vetId: vetId?.toString(),
      status: appointment.status
    });
    
    // Delete the appointment
    await Appointment.findByIdAndDelete(appointmentId);
    console.log('Appointment deleted successfully');
    
    // Create notifications for both buyer and vet
    try {
      const Notification = require('../models/Notification');
      const buyerName = appointment.user?.name || 'Customer';
      const vetName = appointment.vet?.fullName || appointment.vet?.user?.name || 'the veterinarian';
      const petName = appointment.petName || 'pet';
      
      const io = req.app.get('io');
      
      // Notification for buyer
      if (userId) {
        const buyerNotification = new Notification({
          recipient: userId,
          title: 'Appointment Deleted',
          message: `Your appointment with ${vetName} for ${petName} has been deleted.`,
          type: 'appointment',
          data: { 
            appointmentId: appointmentId, 
            vetId: vetId, 
            status: 'deleted'
          }
        });
        await buyerNotification.save();
        
        // Emit real-time notification to buyer
        if (io) {
          io.to(`user-${userId}`).emit('new-notification', {
            id: buyerNotification._id,
            title: buyerNotification.title,
            message: buyerNotification.message,
            type: buyerNotification.type,
            data: buyerNotification.data,
            timestamp: buyerNotification.createdAt,
            read: false
          });
        }
      }
      
      // Notification for vet
      const vetUser = appointment.vet?.user?._id || appointment.vet?.user;
      if (vetUser) {
        const vetNotification = new Notification({
          recipient: vetUser._id || vetUser,
          title: 'Appointment Deleted',
          message: `Appointment with ${buyerName} for ${petName} has been deleted.`,
          type: 'appointment',
          data: { 
            appointmentId: appointmentId, 
            userId: userId, 
            status: 'deleted'
          }
        });
        await vetNotification.save();
        
        // Emit real-time notification to vet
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
      console.error('Failed to create deletion notifications:', notifErr.message);
      // Don't fail the request if notification creation fails
    }
    
    // Emit real-time update
    try {
      const io = req.app.get('io');
      if (io) {
        // Notify both user and vet that appointment was deleted
        if (userId) {
          io.to(`user-${userId}`).emit('appointment-deleted', {
            appointmentId,
            appointment
          });
          // Also emit inquiry update so buyer inquiries refresh
          io.to(`user-${userId}`).emit('inquiry_update', {
            type: 'appointment',
            appointmentId: appointmentId,
            status: 'deleted'
          });
          io.to(`user-${userId}`).emit('inquiry-status-updated', {
            type: 'appointment',
            appointmentId: appointmentId,
            status: 'deleted'
          });
        }
        if (vetId) {
          io.to(`vet-${vetId}`).emit('appointment-deleted', {
            appointmentId,
            appointment
          });
        }
        // Emit general update
        io.emit('appointments-updated');
      }
    } catch (emitErr) {
      console.error('Error emitting socket event:', emitErr);
      // Don't fail the request if socket emit fails
    }
    
    res.json({ message: 'Appointment deleted successfully', appointmentId });
  } catch (err) {
    console.error('Error deleting appointment:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};