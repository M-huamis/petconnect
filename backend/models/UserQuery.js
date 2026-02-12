const mongoose = require('mongoose');

const userQuerySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  queryType: {
    type: String,
    required: true,
    enum: ['issue_resolution', 'appeal', 'other']
  },
  subject: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  adminResponse: {
    type: String
  },
  shadowBanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ShadowBan'
  }
}, { timestamps: true });

module.exports = mongoose.model('UserQuery', userQuerySchema);

