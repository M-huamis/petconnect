const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['vet', 'client'], required: true },
  message: { type: String },
  attachments: [{
    name: String,
    url: String,
    type: String,
    size: Number,
  }],
  createdAt: { type: Date, default: Date.now },
}, { _id: false });

const vetChatSessionSchema = new mongoose.Schema({
  vet: { type: mongoose.Schema.Types.ObjectId, ref: 'Vet', required: true },
  vetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet' },
  roomId: { type: String, required: true, unique: true },
  lastMessageAt: { type: Date, default: Date.now },
  messages: [messageSchema],
}, { timestamps: true });

module.exports = mongoose.model('VetChatSession', vetChatSessionSchema);


