const mongoose = require('mongoose');

const prescriptionItemSchema = new mongoose.Schema({
  medicine: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  duration: { type: String },
  notes: { type: String },
}, { _id: false });

const prescriptionSchema = new mongoose.Schema({
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  vet: { type: mongoose.Schema.Types.ObjectId, ref: 'Vet', required: true },
  vetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet' },
  summary: { type: String },
  followUpDate: { type: Date },
  items: [prescriptionItemSchema],
  attachments: [{
    name: String,
    url: String,
    type: String,
    size: Number,
  }],
  status: { type: String, enum: ['draft', 'submitted'], default: 'submitted' },
}, { timestamps: true });

module.exports = mongoose.model('Prescription', prescriptionSchema);


