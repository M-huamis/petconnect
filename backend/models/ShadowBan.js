const mongoose = require('mongoose');

const shadowBanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bannedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  issueType: {
    type: String,
    required: true,
    enum: ['spam', 'inappropriate_content', 'fraud', 'violation_of_terms', 'other']
  },
  issueDescription: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  resolvedAt: {
    type: Date
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

module.exports = mongoose.model('ShadowBan', shadowBanSchema);

