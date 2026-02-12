const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const PetHealthRecord = require('../models/PetHealthRecord');
const Prescription = require('../models/Prescription');
const VetChatSession = require('../models/VetChatSession');
const Vet = require('../models/Vet');
const Pet = require('../models/Pet');
const User = require('../models/User');
const Notification = require('../models/Notification');

const normalizeObjectId = (value) => {
  if (!value) return null;
  if (value instanceof mongoose.Types.ObjectId) return value.toString();
  return String(value);
};

const resolveVet = async ({ vetId, userId }) => {
  if (vetId) {
    return Vet.findById(vetId);
  }
  if (!userId) return null;
  const vet = await Vet.findOne({ user: userId });
  return vet;
};

exports.getDashboardOverview = async (req, res) => {
  try {
    let vet = await resolveVet({ vetId: req.params.vetId, userId: req.user?.id });
    
    // If vet profile doesn't exist yet (new vet), create a basic one
    if (!vet && req.user?.role === 'vet') {
      const Vet = require('../models/Vet');
      vet = new Vet({
        user: req.user.id,
        specialty: null,
        location: null,
        timings: null,
        consultationFee: 0,
        workingDays: [],
        workingHours: null,
        specialization: [],
      });
      await vet.save();
      
      // Update user with vetProfileId
      const User = require('../models/User');
      await User.findByIdAndUpdate(req.user.id, { vetProfileId: vet._id });
    }
    
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    // Populate user to get the actual user name
    await vet.populate('user', 'name email');
    
    const vetId = vet._id;
    const [appointments, prescriptions, chatSessions] = await Promise.all([
      Appointment.find({ vet: vetId }).populate('user', 'name email').sort({ date: 1 }),
      Prescription.find({ vet: vetId }).sort({ createdAt: -1 }),
      VetChatSession.find({ vet: vetId }).populate('client', 'name email').sort({ lastMessageAt: -1 }),
    ]);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // Use Vet.stats for historical totals (these persist even after deletion)
    // Only count current appointments for active/pending metrics
    const totalConsultationsHistorical = vet.stats?.totalConsultations || 0;
    const consultationsThisMonth = appointments.filter(appt => {
      const apptDate = new Date(appt.date);
      return !Number.isNaN(apptDate.getTime()) && apptDate >= startOfMonth;
    }).length;
    
    const completedAppointments = appointments.filter(appt => appt.status === 'completed');
    const pendingAppointments = appointments.filter(appt => !['completed', 'cancelled', 'rejected'].includes(appt.status));

    const baseFee = vet.consultationFee || 0;
    // Calculate earnings from current appointments this month (only completed ones count)
    const totalEarningsThisMonth = appointments
      .filter(appt => {
        const apptDate = new Date(appt.date);
        return !Number.isNaN(apptDate.getTime()) && 
               apptDate >= startOfMonth && 
               appt.status === 'completed';
      })
      .reduce((sum, appt) => sum + (appt.fee || baseFee), 0);
    
    // Use vet.stats.monthlyEarnings if it's higher (includes deleted appointments that were completed this month)
    const historicalMonthlyEarnings = vet.stats?.monthlyEarnings || 0;
    const finalMonthlyEarnings = Math.max(historicalMonthlyEarnings, totalEarningsThisMonth);

    // Count unique clients from current appointments
    const clientsServed = appointments.reduce((set, appt) => {
      const clientId = normalizeObjectId(appt.user?._id || appt.user);
      if (clientId) set.add(clientId);
      return set;
    }, new Set()).size;

    const upcomingAppointments = appointments.filter(appt => {
      const apptDate = new Date(appt.date);
      if (Number.isNaN(apptDate.getTime())) return false;
      const status = (appt.status || '').toLowerCase();
      return apptDate >= now && ['pending', 'approved', 'rescheduled', 'confirmed'].includes(status);
    }).length;

    const monthlyBuckets = {};
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      monthlyBuckets[key] = {
        label: date.toLocaleString('default', { month: 'short' }),
        consultations: 0,
        earnings: 0,
      };
    }

    // Only count appointments that still exist (not deleted) for trends
    appointments.forEach(appt => {
      const apptDate = new Date(appt.date);
      if (Number.isNaN(apptDate.getTime())) return;
      const key = `${apptDate.getFullYear()}-${apptDate.getMonth()}`;
      if (!monthlyBuckets[key]) return;
      monthlyBuckets[key].consultations += 1;
      monthlyBuckets[key].earnings += (appt.fee || baseFee);
    });

    const consultationTrends = Object.values(monthlyBuckets);

    const categoriesCount = {};
    appointments.forEach(appt => {
      const cat = appt.petType || appt.petCategory || 'General';
      categoriesCount[cat] = (categoriesCount[cat] || 0) + 1;
    });

    const petCategoriesTreated = Object.keys(categoriesCount).map(key => ({
      label: key,
      value: categoriesCount[key],
    })).sort((a, b) => b.value - a.value);

    res.json({
      vet: {
        id: vet._id,
        name: vet.user?.name || vet.fullName || vet.profile?.fullName || 'Veterinary Doctor',
        specialization: vet.specialization?.join(', ') || vet.specialty || 'Veterinary Specialist',
        experienceYears: vet.experienceYears,
        consultationFee: vet.consultationFee,
        stats: vet.stats,
        profilePhoto: vet.profilePhoto,
      },
      metrics: {
        // Use historical total from vet.stats (persists even after deletion)
        // This represents all-time completed consultations
        totalConsultations: totalConsultationsHistorical,
        // Current active appointments count (includes pending, confirmed, etc.)
        totalAppointments: appointments.length,
        clientsServed,
        consultationsThisMonth,
        pendingAppointments: pendingAppointments.length,
        // Current completed appointments (from existing appointments)
        completedAppointments: completedAppointments.length,
        upcomingAppointments,
        totalPrescriptions: prescriptions.length,
        activeChats: chatSessions.length,
        earningsThisMonth: finalMonthlyEarnings,
        // Historical lifetime earnings from vet.stats
        lifetimeEarnings: vet.stats?.lifetimeEarnings || 0,
      },
      consultationTrends,
      petCategoriesTreated,
      recentAppointments: appointments.slice(0, 10),
      recentPrescriptions: prescriptions.slice(0, 5),
      recentChats: chatSessions.slice(0, 5).map(session => ({
        id: session._id,
        roomId: session.roomId,
        client: session.client,
        lastMessageAt: session.lastMessageAt,
        lastMessage: session.messages?.[session.messages.length - 1],
      })),
    });
  } catch (err) {
    console.error('Vet dashboard overview error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getHealthRecords = async (req, res) => {
  try {
    // Try to get vetId from params first (for /health-records/:vetId route)
    // If not in params, try to get from query or use authenticated user's vet profile
    const vetId = req.params.vetId || req.query.vetId;
    const userId = req.user?.id;
    
    const vet = await resolveVet({ vetId, userId });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    const records = await PetHealthRecord.find({ vet: vet._id })
      .populate('pet')
      .populate('owner', 'name email')
      .sort({ updatedAt: -1 });

    // Disable caching for dynamic health records data
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });

    res.json(records || []);
  } catch (err) {
    console.error('Vet health records error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.addHealthNote = async (req, res) => {
  try {
    const { petId, petName, ownerId, appointmentId, note, allergies, chronicConditions } = req.body;
    
    // Allow note to be empty if chronicConditions or allergies are provided
    if (!note && (!chronicConditions || chronicConditions.length === 0) && (!allergies || allergies.length === 0)) {
      return res.status(400).json({ message: 'Note, chronic conditions, or allergies are required' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    let pet;
    let actualOwnerId = ownerId;

    // Try to find pet by ID first
    if (petId && mongoose.Types.ObjectId.isValid(petId)) {
      pet = await Pet.findById(petId);
      if (pet) {
        actualOwnerId = pet.listedBy || pet.owner || ownerId;
      }
    }

    // If pet not found by ID, try to find by name
    if (!pet) {
      if (petName && actualOwnerId) {
        // Try to find existing pet by name and owner
        pet = await Pet.findOne({ 
          name: petName,
          listedBy: actualOwnerId 
        });
      } else if (petId && !mongoose.Types.ObjectId.isValid(petId)) {
        // petId is actually a pet name
        if (!actualOwnerId) {
          return res.status(400).json({ message: 'Pet owner ID is required when using pet name' });
        }
        pet = await Pet.findOne({ 
          name: petId,
          listedBy: actualOwnerId 
        });
      } else {
        return res.status(400).json({ message: 'Pet ID or Pet Name with Owner ID is required' });
      }
    }

    // If pet still not found, create one from appointment (marked as appointment pet)
    if (!pet && petName && actualOwnerId) {
      pet = await Pet.create({
        name: petName,
        listedBy: actualOwnerId,
        type: 'sale', // Required field
        status: 'available',
        isAppointmentPet: true, // Mark as appointment pet so it doesn't show in listings
      });
    }

    if (!pet) {
      return res.status(404).json({ 
        message: 'Pet not found. Please provide pet name and owner ID to create a health record.' 
      });
    }

    if (!actualOwnerId) {
      actualOwnerId = pet.listedBy || pet.owner;
      if (!actualOwnerId) {
      return res.status(400).json({ message: 'Pet owner information missing' });
    }
    }

    // Build update object conditionally
    // $setOnInsert only runs on document creation (upsert), $set always runs
    const updateObj = {
        $setOnInsert: {
        pet: pet._id,
        owner: actualOwnerId,
          vet: vet._id,
        },
        $set: {
          lastVisit: new Date(),
        },
    };

    // Add chronic conditions if provided
    if (chronicConditions && chronicConditions.length > 0) {
      updateObj.$addToSet = {
        chronicConditions: { $each: chronicConditions },
      };
    }

    // Build $push operations
    const pushOps = {};
    
    // Add medical note if provided
    if (note && note.trim()) {
      pushOps.medicalNotes = {
        note: note.trim(),
            addedBy: req.user?.id,
            appointment: appointmentId || null,
      };
    }

    // Handle allergies - check if they exist and update, otherwise add
    let existingRecord = null;
    if (allergies && allergies.length > 0) {
      // First get the record to check existing allergies
      existingRecord = await PetHealthRecord.findOne({ pet: pet._id });
      
      if (existingRecord) {
        // Check each allergy and update if exists, otherwise add
        allergies.forEach(newAllergy => {
          const allergenName = (newAllergy.allergen || newAllergy).toLowerCase();
          const existingAllergyIndex = existingRecord.allergies.findIndex(
            a => a.allergen && a.allergen.toLowerCase() === allergenName
          );
          
          if (existingAllergyIndex !== -1) {
            // Update existing allergy
            existingRecord.allergies[existingAllergyIndex].severity = newAllergy.severity || existingRecord.allergies[existingAllergyIndex].severity || 'mild';
            existingRecord.allergies[existingAllergyIndex].notes = newAllergy.notes || existingRecord.allergies[existingAllergyIndex].notes || '';
            existingRecord.allergies[existingAllergyIndex].updatedAt = new Date();
          } else {
            // Add new allergy
            existingRecord.allergies.push({
              allergen: newAllergy.allergen || newAllergy,
              severity: newAllergy.severity || 'mild',
              notes: newAllergy.notes || '',
            });
          }
        });
        
        // Update lastVisit
        existingRecord.lastVisit = new Date();
        await existingRecord.save();
      } else {
        // Record doesn't exist, use push operation
        pushOps.allergies = {
          $each: allergies.map(item => ({
              allergen: item.allergen || item,
              severity: item.severity || 'mild',
            notes: item.notes || '',
            })),
        };
      }
    }

    // Only add $push if there are operations to perform and record doesn't exist
    if (Object.keys(pushOps).length > 0) {
      updateObj.$push = pushOps;
    }

    // Only do findOneAndUpdate if we haven't already updated the record for allergies
    let record;
    if (existingRecord && allergies && allergies.length > 0) {
      // Already updated, just populate
      record = existingRecord;
      await record.populate('pet');
      await record.populate('owner', 'name email');
    } else {
      record = await PetHealthRecord.findOneAndUpdate(
        { pet: pet._id },
        updateObj,
      { upsert: true, new: true }
    )
      .populate('pet')
      .populate('owner', 'name email');
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`vet-${vet._id}`).emit('health-records-updated', { petId: pet._id });
      if (note && note.trim()) {
        io.to(`user-${actualOwnerId}`).emit('pet-health-updated', {
          petId: pet._id,
        noteSnippet: note.slice(0, 120),
        timestamp: new Date(),
      });
      }
    }

    res.json(record);
  } catch (err) {
    console.error('Add health note error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.addVaccination = async (req, res) => {
  try {
    const { petId, petName, ownerId, name, date, nextDueDate, notes, updateOnly } = req.body;
    // Allow submission with just nextDueDate (for updating existing vaccination)
    if ((!petId && !petName) || (!name && !nextDueDate)) {
      return res.status(400).json({ message: 'Pet ID or Pet Name, and either vaccination name or nextDueDate are required' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    let pet;
    let actualOwnerId = ownerId;

    // Try to find pet by ID first
    if (petId && mongoose.Types.ObjectId.isValid(petId)) {
      pet = await Pet.findById(petId);
      if (pet) {
        actualOwnerId = pet.listedBy || pet.owner || ownerId;
      }
    }

    // If pet not found by ID, try to find by name
    if (!pet) {
      if (petName && actualOwnerId) {
        pet = await Pet.findOne({ 
          name: petName,
          listedBy: actualOwnerId 
        });
      } else if (petId && !mongoose.Types.ObjectId.isValid(petId)) {
        if (!actualOwnerId) {
          return res.status(400).json({ message: 'Pet owner ID is required when using pet name' });
        }
        pet = await Pet.findOne({ 
          name: petId,
          listedBy: actualOwnerId 
        });
      } else {
        return res.status(400).json({ message: 'Pet ID or Pet Name with Owner ID is required' });
      }
    }

    // If pet still not found, create one from appointment (marked as appointment pet)
    if (!pet && petName && actualOwnerId) {
      pet = await Pet.create({
        name: petName,
        listedBy: actualOwnerId,
        type: 'sale', // Required field
        status: 'available',
        isAppointmentPet: true, // Mark as appointment pet so it doesn't show in listings
      });
    }

    if (!pet) {
      return res.status(404).json({ 
        message: 'Pet not found. Please provide pet name and owner ID to create a health record.' 
      });
    }

    if (!actualOwnerId) {
      actualOwnerId = pet.listedBy || pet.owner;
      if (!actualOwnerId) {
      return res.status(400).json({ message: 'Pet owner information missing' });
      }
    }

    // First, find the existing record
    let record = await PetHealthRecord.findOne({ pet: pet._id })
      .populate('pet')
      .populate('owner', 'name email');

    // If record doesn't exist, create it (only if we have name and date)
    if (!record) {
      if (!name || !date) {
        return res.status(400).json({ message: 'Cannot create new vaccination record without name and date' });
      }
      record = await PetHealthRecord.create({
        pet: pet._id,
        owner: actualOwnerId,
        vet: vet._id,
        lastVisit: new Date(),
        vaccinations: [{
          name,
          date: new Date(date),
          nextDueDate: nextDueDate ? new Date(nextDueDate) : undefined,
          notes: notes || '',
        }]
      });
      await record.populate('pet');
      await record.populate('owner', 'name email');
    } else {
      let updated = false;
      
      // Priority 1: If only nextDueDate is provided (no name), update the most recent vaccination
      if (!name && nextDueDate) {
        // Find the most recent vaccination (preferably without nextDueDate, or any if all have it)
        const candidates = record.vaccinations
          .map((v, index) => ({ v, index }))
          .sort((a, b) => {
            // Sort by date, most recent first
            const dateA = a.v.date ? new Date(a.v.date).getTime() : 0;
            const dateB = b.v.date ? new Date(b.v.date).getTime() : 0;
            return dateB - dateA;
          });
        
        // Prefer vaccination without nextDueDate, otherwise use most recent
        let target = candidates.find(({ v }) => !v.nextDueDate) || candidates[0];
        
        if (target) {
          // Update the most recent vaccination's nextDueDate
          record.vaccinations[target.index].nextDueDate = new Date(nextDueDate);
          if (date) {
            record.vaccinations[target.index].date = new Date(date);
          }
          if (notes) {
            record.vaccinations[target.index].notes = notes;
          }
          record.vaccinations[target.index].updatedAt = new Date();
          updated = true;
        }
      }
      
      // Priority 2: If name is provided, find exact match
      if (!updated && name) {
        const vaccinationName = name;
        const existingVaccinationIndex = record.vaccinations.findIndex(
          v => v.name && v.name.toLowerCase() === vaccinationName.toLowerCase()
        );

        if (existingVaccinationIndex !== -1) {
          // Update existing vaccination
          if (date) {
            record.vaccinations[existingVaccinationIndex].date = new Date(date);
          }
          if (nextDueDate) {
            record.vaccinations[existingVaccinationIndex].nextDueDate = new Date(nextDueDate);
          }
          if (notes) {
            record.vaccinations[existingVaccinationIndex].notes = notes;
          }
          record.vaccinations[existingVaccinationIndex].updatedAt = new Date();
          updated = true;
        }
      }
      
      // Only add new vaccination if no existing one was found and we have name and date
      if (!updated) {
        if (!name || !date) {
          return res.status(400).json({ message: 'Cannot add new vaccination without name and date. Existing vaccination not found to update.' });
        }
        // Use provided date or default to today
        const vaccinationDate = date ? new Date(date) : new Date();
        record.vaccinations.push({
          name,
          date: vaccinationDate,
          nextDueDate: nextDueDate ? new Date(nextDueDate) : undefined,
          notes: notes || '',
        });
      }
      
      record.lastVisit = new Date();
      await record.save();
    }

    // If nextDueDate is provided, create an appointment for the buyer
    if (nextDueDate) {
      try {

        // Check if appointment already exists for this date and pet
        const existingAppointment = await Appointment.findOne({
          vet: vet._id,
          user: actualOwnerId,
          petName: pet.name,
          date: new Date(nextDueDate),
          status: { $in: ['pending', 'contacted', 'confirmed'] }
        });

        if (!existingAppointment) {
          // Create new appointment
          const appointment = new Appointment({
            vet: vet._id,
            user: actualOwnerId,
            petName: pet.name,
            petType: pet.species || pet.breed || 'Unknown',
            petCategory: pet.breed || '',
            date: new Date(nextDueDate),
            notes: `Follow-up appointment for ${name} vaccination. Scheduled by veterinarian.`,
            fee: vet.consultationFee || 0,
            status: 'pending',
          });
          await appointment.save();

          // Get user details for notification
          const owner = await User.findById(actualOwnerId).select('name email');
          const vetUser = await User.findById(vet.user?._id || vet.user).select('name');

          // Create notification for buyer
          const buyerNotification = new Notification({
            recipient: actualOwnerId,
            title: 'Upcoming Appointment Scheduled',
            message: `Dr. ${vetUser?.name || vet.fullName || 'Veterinarian'} has scheduled a follow-up appointment for ${pet.name}'s ${name} vaccination on ${new Date(nextDueDate).toLocaleDateString()}.`,
            type: 'appointment',
            data: { 
              appointmentId: appointment._id, 
              vetId: vet._id, 
              date: nextDueDate, 
              petName: pet.name,
              status: 'pending'
            }
          });
          await buyerNotification.save();

          // Create notification for vet
          const vetNotification = new Notification({
            recipient: vet.user?._id || vet.user,
            title: 'Appointment Scheduled',
            message: `You scheduled a follow-up appointment for ${owner?.name || 'Client'}'s pet ${pet.name} (${name} vaccination) on ${new Date(nextDueDate).toLocaleDateString()}.`,
            type: 'appointment',
            data: { 
              appointmentId: appointment._id, 
              userId: actualOwnerId, 
              date: nextDueDate, 
              petName: pet.name,
              status: 'pending'
            }
          });
          await vetNotification.save();

          // Emit real-time notifications
          const io = req.app.get('io');
          if (io) {
            const vetUserId = vet.user?._id || vet.user;
            
            // Populate appointment for real-time updates
            const populatedAppointment = await Appointment.findById(appointment._id)
              .populate('user', 'name email profile')
              .populate('vet', 'fullName specialty clinicName');

            // Notify buyer
            io.to(`user-${actualOwnerId}`).emit('new-notification', {
              id: buyerNotification._id,
              title: buyerNotification.title,
              message: buyerNotification.message,
              type: buyerNotification.type,
              data: buyerNotification.data,
              timestamp: buyerNotification.createdAt,
              read: false
            });

            // Notify vet
            io.to(`user-${vetUserId}`).emit('new-notification', {
              id: vetNotification._id,
              title: vetNotification.title,
              message: vetNotification.message,
              type: vetNotification.type,
              data: vetNotification.data,
              timestamp: vetNotification.createdAt,
              read: false
            });

            // Emit appointment events to BUYER
            io.to(`user-${actualOwnerId}`).emit('appointment-request-sent', {
              appointmentId: appointment._id,
              vetId: vet._id,
              date: nextDueDate,
              petName: pet.name
            });
            io.to(`user-${actualOwnerId}`).emit('new-appointment', {
              appointment: populatedAppointment,
              vet: vet
            });
            io.to(`user-${actualOwnerId}`).emit('appointments-updated');
            
            // Emit inquiry update for buyer
            io.to(`user-${actualOwnerId}`).emit('inquiry_update', {
              type: 'appointment',
              appointmentId: appointment._id,
              status: 'pending'
            });

            // Emit appointment events to VET (so vet appointments page updates)
            io.to(`vet-${vet._id}`).emit('new-appointment', {
              appointment: populatedAppointment,
              user: populatedAppointment.user
            });
            io.to(`vet-${vet._id}`).emit('appointments-updated');
            io.to(`user-${vetUserId}`).emit('appointments-updated');
            
            // Also emit to vet's user room for dashboard updates
            io.to(`user-${vetUserId}`).emit('new-appointment', {
              appointment: populatedAppointment,
              user: populatedAppointment.user
            });
          }
        }
      } catch (appointmentErr) {
        console.error('Failed to create appointment from nextDueDate:', appointmentErr);
        // Don't fail the vaccination addition if appointment creation fails
      }
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`vet-${vet._id}`).emit('health-records-updated', { petId: pet._id });
      io.to(`user-${actualOwnerId}`).emit('pet-health-updated', {
        petId: pet._id,
        noteSnippet: `Vaccination: ${name}`,
        timestamp: new Date(),
      });
    }

    res.json(record);
  } catch (err) {
    console.error('Add vaccination error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.addWeightRecord = async (req, res) => {
  try {
    const { petId, petName, ownerId, weight, date, notes } = req.body;
    if ((!petId && !petName) || !weight || !date) {
      return res.status(400).json({ message: 'Pet ID or Pet Name, weight, and date are required' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    let pet;
    let actualOwnerId = ownerId;

    // Try to find pet by ID first
    if (petId && mongoose.Types.ObjectId.isValid(petId)) {
      pet = await Pet.findById(petId);
      if (pet) {
        actualOwnerId = pet.listedBy || pet.owner || ownerId;
      }
    }

    // If pet not found by ID, try to find by name
    if (!pet) {
      if (petName && actualOwnerId) {
        pet = await Pet.findOne({ 
          name: petName,
          listedBy: actualOwnerId 
        });
      } else if (petId && !mongoose.Types.ObjectId.isValid(petId)) {
        if (!actualOwnerId) {
          return res.status(400).json({ message: 'Pet owner ID is required when using pet name' });
        }
        pet = await Pet.findOne({ 
          name: petId,
          listedBy: actualOwnerId 
        });
      } else {
        return res.status(400).json({ message: 'Pet ID or Pet Name with Owner ID is required' });
      }
    }

    // If pet still not found, create one from appointment (marked as appointment pet)
    if (!pet && petName && actualOwnerId) {
      pet = await Pet.create({
        name: petName,
        listedBy: actualOwnerId,
        type: 'sale', // Required field
        status: 'available',
        isAppointmentPet: true, // Mark as appointment pet so it doesn't show in listings
      });
    }

    if (!pet) {
      return res.status(404).json({ 
        message: 'Pet not found. Please provide pet name and owner ID to create a health record.' 
      });
    }

    if (!actualOwnerId) {
      actualOwnerId = pet.listedBy || pet.owner;
      if (!actualOwnerId) {
        return res.status(400).json({ message: 'Pet owner information missing' });
      }
    }

    // First, find the existing record
    let record = await PetHealthRecord.findOne({ pet: pet._id })
      .populate('pet')
      .populate('owner', 'name email');

    // If record doesn't exist, create it
    if (!record) {
      record = await PetHealthRecord.create({
        pet: pet._id,
        owner: actualOwnerId,
        vet: vet._id,
        lastVisit: new Date(),
        weightRecords: [{
          weight: parseFloat(weight),
          date: new Date(date),
          notes: notes || '',
        }]
      });
      await record.populate('pet');
      await record.populate('owner', 'name email');
    } else {
      // Check if there's a weight record with the same date (same day)
      const weightDate = new Date(date);
      weightDate.setHours(0, 0, 0, 0);
      
      const existingWeightIndex = record.weightRecords.findIndex(w => {
        if (!w.date) return false;
        const wDate = new Date(w.date);
        wDate.setHours(0, 0, 0, 0);
        return wDate.getTime() === weightDate.getTime();
      });

      if (existingWeightIndex !== -1) {
        // Update existing weight record for the same date
        record.weightRecords[existingWeightIndex].weight = parseFloat(weight);
        if (notes) {
          record.weightRecords[existingWeightIndex].notes = notes;
        }
        record.weightRecords[existingWeightIndex].updatedAt = new Date();
        record.lastVisit = new Date();
        await record.save();
      } else {
        // Add new weight record
        record.weightRecords.push({
          weight: parseFloat(weight),
          date: new Date(date),
          notes: notes || '',
        });
        record.lastVisit = new Date();
        await record.save();
      }
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`vet-${vet._id}`).emit('health-records-updated', { petId: pet._id });
    }

    res.json(record);
  } catch (err) {
    console.error('Add weight record error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete health record item (vaccination, weight, allergy, medical note, chronic condition)
exports.deleteHealthRecordItem = async (req, res) => {
  try {
    const { petId, petName, ownerId, itemType, itemIndex } = req.body;
    
    if (!petId && !petName) {
      return res.status(400).json({ message: 'Pet ID or Pet Name is required' });
    }

    if (!itemType) {
      return res.status(400).json({ message: 'Item type is required (vaccination, weight, allergy, medicalNote, chronicCondition)' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    let pet;
    let actualOwnerId = ownerId;

    // Find pet
    if (petId && mongoose.Types.ObjectId.isValid(petId)) {
      pet = await Pet.findById(petId);
      if (pet) {
        actualOwnerId = pet.listedBy || pet.owner || ownerId;
      }
    }

    if (!pet && petName && actualOwnerId) {
      pet = await Pet.findOne({ 
        name: petName,
        listedBy: actualOwnerId 
      });
    }

    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    if (!actualOwnerId) {
      actualOwnerId = pet.listedBy || pet.owner;
    }

    // Find health record
    const record = await PetHealthRecord.findOne({ pet: pet._id, vet: vet._id });
    if (!record) {
      return res.status(404).json({ message: 'Health record not found' });
    }

    // Delete item based on type by modifying the array and saving
    let updated = false;
    
    if (itemType === 'vaccination' && typeof itemIndex === 'number' && record.vaccinations && record.vaccinations.length > itemIndex) {
      record.vaccinations.splice(itemIndex, 1);
      updated = true;
    } else if (itemType === 'weight' && typeof itemIndex === 'number' && record.weightRecords && record.weightRecords.length > itemIndex) {
      record.weightRecords.splice(itemIndex, 1);
      updated = true;
    } else if (itemType === 'allergy' && typeof itemIndex === 'number' && record.allergies && record.allergies.length > itemIndex) {
      record.allergies.splice(itemIndex, 1);
      updated = true;
    } else if (itemType === 'medicalNote' && typeof itemIndex === 'number' && record.medicalNotes && record.medicalNotes.length > itemIndex) {
      record.medicalNotes.splice(itemIndex, 1);
      updated = true;
    } else if (itemType === 'chronicCondition' && typeof itemIndex === 'number' && record.chronicConditions && record.chronicConditions.length > itemIndex) {
      record.chronicConditions.splice(itemIndex, 1);
      updated = true;
    } else {
      return res.status(400).json({ message: 'Invalid item type or index' });
    }

    if (!updated) {
      return res.status(400).json({ message: 'Item not found or could not be deleted' });
    }

    // Save the updated record
    await record.save();

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`vet-${vet._id}`).emit('health-records-updated', { petId: pet._id });
      io.to(`user-${actualOwnerId}`).emit('pet-health-updated', {
        petId: pet._id,
        timestamp: new Date(),
      });
    }

    res.json({ success: true, message: `${itemType} deleted successfully` });
  } catch (err) {
    console.error('Delete health record item error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete entire health record for a pet
exports.deleteHealthRecord = async (req, res) => {
  try {
    const { petId, petName, ownerId } = req.body;
    
    if (!petId && !petName) {
      return res.status(400).json({ message: 'Pet ID or Pet Name is required' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    let pet;
    let actualOwnerId = ownerId;

    // Find pet
    if (petId && mongoose.Types.ObjectId.isValid(petId)) {
      pet = await Pet.findById(petId);
      if (pet) {
        actualOwnerId = pet.listedBy || pet.owner || ownerId;
      }
    }

    if (!pet && petName && actualOwnerId) {
      pet = await Pet.findOne({ 
        name: petName,
        listedBy: actualOwnerId 
      });
    }

    if (!pet) {
      return res.status(404).json({ message: 'Pet not found' });
    }

    if (!actualOwnerId) {
      actualOwnerId = pet.listedBy || pet.owner;
    }

    // Delete health record
    const result = await PetHealthRecord.deleteOne({ pet: pet._id, vet: vet._id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Health record not found' });
    }

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`vet-${vet._id}`).emit('health-records-updated', { petId: pet._id });
      io.to(`user-${actualOwnerId}`).emit('pet-health-updated', {
        petId: pet._id,
        timestamp: new Date(),
      });
    }

    res.json({ success: true, message: 'Health record deleted successfully' });
  } catch (err) {
    console.error('Delete health record error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete all health records for a vet
exports.deleteAllHealthRecords = async (req, res) => {
  try {
    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    // Delete all health records for this vet
    const result = await PetHealthRecord.deleteMany({ vet: vet._id });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`vet-${vet._id}`).emit('health-records-updated', { allDeleted: true });
      const vetUserId = vet.user?._id || vet.user;
      if (vetUserId) {
        io.to(`user-${vetUserId}`).emit('pet-health-updated', {
          allDeleted: true,
          timestamp: new Date(),
        });
      }
    }

    res.json({ success: true, message: 'All health records deleted successfully', deletedCount: result.deletedCount });
  } catch (err) {
    console.error('Delete all health records error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createPrescription = async (req, res) => {
  try {
    const { appointmentId, items, summary, followUpDate, attachments } = req.body;
    if (!appointmentId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Appointment ID and at least one item are required' });
    }

    const appointment = await Appointment.findById(appointmentId).populate('user');
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    const prescription = await Prescription.create({
      appointment: appointmentId,
      vet: vet._id,
      vetUser: vet.user,
      client: appointment.user,
      pet: req.body.petId || null,
      summary,
      followUpDate,
      items,
      attachments,
    });

    await PetHealthRecord.findOneAndUpdate(
      { pet: prescription.pet },
      {
        $setOnInsert: {
          pet: prescription.pet,
          owner: appointment.user,
          vet: vet._id,
        },
        $set: {
          vet: vet._id,
          lastVisit: new Date(),
        },
        $push: {
          prescriptions: {
            prescription: prescription._id,
          },
        },
      },
      { upsert: true }
    );

    if (appointment.user) {
      const notification = new Notification({
        recipient: appointment.user,
        title: 'New Prescription Available',
        message: `Dr. ${vet.fullName || vet.specialty || 'Vet'} has added a prescription for ${appointment.petName || 'your pet'}.`,
        type: 'prescription',
        data: {
          prescriptionId: prescription._id,
          appointmentId,
        },
      });
      await notification.save();

      const io = req.app.get('io');
      if (io) {
        io.to(`user-${appointment.user}`).emit('new-notification', {
          id: notification._id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          data: notification.data,
          timestamp: notification.createdAt,
          read: false,
        });
        io.to(`user-${appointment.user}`).emit('prescription-created', {
          prescriptionId: prescription._id,
          appointmentId,
        });
      }
    }

    res.status(201).json(await prescription.populate('client', 'name email'));
  } catch (err) {
    console.error('Create prescription error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updatePrescription = async (req, res) => {
  try {
    const { prescriptionId } = req.params;
    const update = req.body;
    const prescription = await Prescription.findByIdAndUpdate(
      prescriptionId,
      update,
      { new: true }
    );

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`user-${prescription.client}`).emit('prescription-updated', {
        prescriptionId: prescription._id,
        appointmentId: prescription.appointment,
      });
    }

    res.json(prescription);
  } catch (err) {
    console.error('Update prescription error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getChatSessions = async (req, res) => {
  try {
    const vet = await resolveVet({ vetId: req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    const sessions = await VetChatSession.find({ vet: vet._id })
      .populate('client', 'name email')
      .populate('vetUser', 'name email')
      .sort({ lastMessageAt: -1 });

    res.json(sessions);
  } catch (err) {
    console.error('Get chat sessions error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.ensureChatSession = async (req, res) => {
  try {
    const { appointmentId, clientId, petId } = req.body;
    if (!appointmentId || !clientId) {
      return res.status(400).json({ message: 'Appointment ID and client ID are required' });
    }

    const vet = await resolveVet({ vetId: req.body.vetId || req.params.vetId, userId: req.user?.id });
    if (!vet) {
      return res.status(404).json({ message: 'Vet profile not found' });
    }

    const roomId = `appointment-${appointmentId}`;
    let session = await VetChatSession.findOne({ roomId });
    if (!session) {
      session = await VetChatSession.create({
        vet: vet._id,
        vetUser: vet.user,
        client: clientId,
        appointment: appointmentId,
        pet: petId,
        roomId,
      });
    }

    res.json(await session.populate('client', 'name email'));
  } catch (err) {
    console.error('Ensure chat session error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.sendChatMessage = async (req, res) => {
  try {
    const { roomId, message, attachments } = req.body;
    if (!roomId || (!message && (!attachments || attachments.length === 0))) {
      return res.status(400).json({ message: 'Message content or attachments are required' });
    }

    const session = await VetChatSession.findOne({ roomId });
    if (!session) {
      return res.status(404).json({ message: 'Chat session not found' });
    }

    const senderId = req.user?.id;
    if (!senderId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const senderRole = normalizeObjectId(senderId) === normalizeObjectId(session.vetUser) ? 'vet' : 'client';

    const messagePayload = {
      sender: senderId,
      senderRole,
      message,
      attachments,
      createdAt: new Date(),
    };

    session.messages.push(messagePayload);
    session.lastMessageAt = new Date();
    await session.save();

    const io = req.app.get('io');
    if (io) {
      io.to(roomId).emit('receive-message', {
        roomId,
        ...messagePayload,
      });
    }

    res.status(201).json(messagePayload);
  } catch (err) {
    console.error('Send chat message error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


