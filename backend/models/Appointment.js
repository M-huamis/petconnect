const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  vet: { type: mongoose.Schema.Types.ObjectId, ref: 'Vet', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  petName: String,
  petType: String,
  petCategory: String,
  date: Date,
  status: { type: String, default: 'pending' },
  contact: String,
  notes: String,
  fee: { type: Number, default: 0 },
  cancelledBy: { type: String, enum: ['vet', 'buyer'], default: null }, // Track who cancelled
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema); 