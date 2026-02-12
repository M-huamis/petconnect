const mongoose = require('mongoose');

const vetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Legacy fields for backward compatibility
  specialty: { type: String },
  location: { type: String },
  timings: { type: String },
  profile: { type: mongoose.Schema.Types.Mixed },

  // Expanded profile metadata
  fullName: { type: String },
  gender: { type: String },
  contactNumber: { type: String },
  email: { type: String },
  nationalId: { type: String },
  licenseNumber: { type: String },
  specialization: [{ type: String }],
  experienceYears: { type: Number, default: 0 },
  consultationFee: { type: Number, default: 0 },
  clinicName: { type: String },
  clinicAddress: { type: String },
  clinicContact: { type: String },
  clinicMapLink: { type: String },

  workingDays: [{ type: String }],
  workingHours: { type: String },
  profilePhoto: { type: String },
  maxBookingsPerDay: { type: Number, default: 0 },
  emergencyBooking: { type: Boolean, default: false },
  consultationTypes: [{ type: String }],
  services: [{ type: String }],
  availableSlots: [Date], // Available appointment slots
  bookedSlots: [Date], // Track which slots are booked
  verificationDocuments: {
    degreeCertificate: { type: String },
    registrationCertificate: { type: String },
    nationalIdDoc: { type: String }
  },

  stats: {
    totalConsultations: { type: Number, default: 0 },
    monthlyEarnings: { type: Number, default: 0 },
    lifetimeEarnings: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
}, { timestamps: true });

module.exports = mongoose.model('Vet', vetSchema); 