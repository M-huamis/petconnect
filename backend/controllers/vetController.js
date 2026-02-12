const Vet = require('../models/Vet');
const User = require('../models/User');
const bcrypt = require('bcrypt');

exports.registerVet = async (req, res) => {
  try {
    const {
      fullName, gender, dob, contactNumber, email, password, nationalId,
      degree, university, graduationYear, experienceYears, specialization,
      consultationFee, clinicLocation, clinicName, clinicAddress, clinicContact, clinicMapLink,
      workingDays, workingHours, maxBookingsPerDay, emergencyBooking, consultationTypes,
      services, licenseNumber
    } = req.body;

    // Handle file uploads
    const profilePhoto = req.files?.profilePhoto?.[0]?.path;
    const degreeCertificate = req.files?.degreeCertificate?.[0]?.path;
    const registrationCertificate = req.files?.registrationCertificate?.[0]?.path;
    const nationalIdDoc = req.files?.nationalIdDoc?.[0]?.path;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create Vet profile
    const vet = new Vet({
      fullName, gender, dob, contactNumber, email, password: hashedPassword, nationalId,
      degree, university, graduationYear, experienceYears, specialization: JSON.parse(specialization),
      consultationFee, clinicLocation, clinicName, clinicAddress, clinicContact, clinicMapLink,
      workingDays: JSON.parse(workingDays), workingHours, maxBookingsPerDay, emergencyBooking,
      consultationTypes: JSON.parse(consultationTypes), services: JSON.parse(services), licenseNumber,
      profilePhoto, degreeCertificate, registrationCertificate, nationalIdDoc
    });
    await vet.save();

    // Create User account linked to Vet profile
    const user = new User({
      name: fullName,
      email,
      password: hashedPassword,
      role: 'vet',
      vetProfileId: vet._id
    });
    await user.save();

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('vet-registered', vet);
      io.emit('vets-updated');
    }

    res.status(201).json({ message: 'Vet registered successfully', vetId: vet._id, userId: user._id });
  } catch (err) {
    res.status(400).json({ message: 'Vet registration failed', error: err.message });
  }
};

exports.getPublicVets = async (req, res) => {
  try {
    const vets = await Vet.find({})
      .populate('user', 'name email isShadowBanned isActive')
      .select('fullName specialization clinicAddress consultationFee avgRating reviews profilePhoto clinicName clinicContact clinicMapLink workingDays workingHours services user');
    
    // Filter out shadow banned vets
    const activeVets = vets.filter(vet => {
      const user = vet.user;
      return user && !user.isShadowBanned && user.isActive !== false;
    });
    
    res.json(activeVets);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch vets', error: err.message });
  }
};

exports.getVetProfile = async (req, res) => {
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
    res.status(500).json({ message: 'Failed to fetch vet profile', error: err.message });
  }
};
