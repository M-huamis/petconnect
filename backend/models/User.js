const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true }, // Removed unique: true - allow same email with different roles
  password: { type: String, required: true },
  role: { type: String, enum: ['buyer', 'seller', 'vet', 'admin'], required: true },
  profile: { type: mongoose.Schema.Types.Mixed }, // role-specific fields
  vetProfileId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vet' },
  isActive: { type: Boolean, default: true },
  isShadowBanned: { type: Boolean, default: false },
}, { timestamps: true });

// Create compound unique index on email + role (same email can have different roles)
userSchema.index({ email: 1, role: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema); 