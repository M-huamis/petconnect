const mongoose = require('mongoose');

const vetReviewSchema = new mongoose.Schema({
  vet: { type: mongoose.Schema.Types.ObjectId, ref: 'Vet', required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' },
}, { timestamps: true });

// Ensure one review per appointment
vetReviewSchema.index({ appointment: 1 }, { unique: true });

module.exports = mongoose.model('VetReview', vetReviewSchema);

