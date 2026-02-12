const mongoose = require('mongoose');

const petInquirySchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pet: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  orderType: {
    type: String,
    enum: ['pet', 'product', 'service', 'adoption', 'lostfound'],
    default: 'pet'
  },
  contactNumber: {
    type: String,
    required: true
  },
  preferredTime: {
    type: String,
    required: false // Optional for products, required validation handled in frontend for pets/services
  },
  message: {
    type: String
  },
  deliveryAddress: {
    type: String
  },
  city: {
    type: String
  },
  postalCode: {
    type: String
  },
  country: {
    type: String,
    default: 'Pakistan'
  },
  deliveryInstructions: {
    type: String
  },
  deliveryType: {
    type: String,
    enum: ['delivery', 'takeaway'],
    default: 'delivery'
  },
  status: {
    type: String,
    enum: ['pending', 'contacted', 'completed', 'cancelled'],
    default: 'pending'
  },
  cancelledBy: { type: String, enum: ['seller', 'buyer'], default: null }, // Track who cancelled (seller = vet/seller, buyer = buyer)
  quantity: {
    type: Number,
    default: 1
  }
}, { timestamps: true });

module.exports = mongoose.model('PetInquiry', petInquirySchema);