const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/petconnect';
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected to:', mongoURI);
  } catch (err) {
    console.error('MongoDB connection error:', err);
    console.log('Please ensure MongoDB is running and the connection string is correct');
    process.exit(1);
  }
};

module.exports = connectDB; 