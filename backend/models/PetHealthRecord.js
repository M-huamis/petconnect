const mongoose = require('mongoose');

const vaccinationSchema = new mongoose.Schema({
  name: String,
  date: Date,
  nextDueDate: Date,
  notes: String,
}, { _id: false, timestamps: true });

const medicalNoteSchema = new mongoose.Schema({
  note: String,
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  addedAt: { type: Date, default: Date.now },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
}, { _id: false });

const allergySchema = new mongoose.Schema({
  allergen: String,
  severity: { type: String, enum: ['mild', 'moderate', 'severe'], default: 'mild' },
  notes: String,
}, { _id: false, timestamps: true });

const weightRecordSchema = new mongoose.Schema({
  weight: Number,
  date: Date,
  notes: String,
}, { _id: false, timestamps: true });

const prescriptionReferenceSchema = new mongoose.Schema({
  prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const petHealthRecordSchema = new mongoose.Schema({
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vet: { type: mongoose.Schema.Types.ObjectId, ref: 'Vet' },
  lastVisit: { type: Date },
  chronicConditions: [{ type: String }],
  vaccinations: [vaccinationSchema],
  medicalNotes: [medicalNoteSchema],
  allergies: [allergySchema],
  weightRecords: [weightRecordSchema],
  prescriptions: [prescriptionReferenceSchema],
}, { timestamps: true });

module.exports = mongoose.model('PetHealthRecord', petHealthRecordSchema);


