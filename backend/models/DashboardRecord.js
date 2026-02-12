const mongoose = require('mongoose');

const DashboardRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  role: {
    type: String,
    required: true,
    enum: ['buyer', 'seller', 'vet', 'admin'],
    index: true
  },
  recordType: {
    type: String,
    required: true,
    enum: ['inquiry', 'order', 'appointment', 'product', 'pet', 'service', 'booking'],
    index: true
  },
  originalId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    index: true
  },
  status: {
    type: String,
    required: true
  },
  // Store relevant data for analytics
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  // Store amount/revenue for financial analytics
  amount: {
    type: Number,
    default: 0
  },
  // Store date for time-based analytics
  recordDate: {
    type: Date,
    required: true,
    index: true
  },
  // Metadata
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Index for efficient queries
DashboardRecordSchema.index({ userId: 1, role: 1, recordType: 1, recordDate: -1 });
DashboardRecordSchema.index({ userId: 1, recordDate: -1 });

module.exports = mongoose.model('DashboardRecord', DashboardRecordSchema);


