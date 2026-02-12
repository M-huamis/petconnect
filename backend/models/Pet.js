const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  // Basic Info
  name: { type: String, required: true },
  species: { type: String },
  breed: { type: String },
  age: { type: String }, // e.g. '2 years', '6 months'
  gender: { type: String, enum: ['male', 'female', 'Male', 'Female', ''], lowercase: true },
  color: { type: String },

  // Identification
  microchip: { type: String },
  vaccinationStatus: { type: String },
  vaccinationDate: { type: String },
  medicalHistory: { type: String },

  // Lifestyle / Behavior
  temperament: { type: String },
  trainedFor: { type: String },
  specialNeeds: { type: String },

  // Media
  images: [String],
  description: { type: String },

  // Owner/Contact
  ownerName: { type: String },
  contact: { type: String },
  location: { type: String },
  sellerEmail: { type: String },

  // Sale/Adoption
  type: { type: String, enum: ['sale', 'adoption'], required: true, lowercase: true },
  price: { type: Number },

  listedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['available', 'sold', 'adopted'], default: 'available' },
  
  // Flag to identify pets created through appointments (should not appear in listings)
  isAppointmentPet: { type: Boolean, default: false },
}, { timestamps: true });

// Pre-save middleware to normalize gender and type to lowercase
petSchema.pre('save', function(next) {
  if (this.gender) {
    this.gender = this.gender.toLowerCase();
  }
  if (this.type) {
    this.type = this.type.toLowerCase();
  }
  next();
});

module.exports = mongoose.model('Pet', petSchema); 