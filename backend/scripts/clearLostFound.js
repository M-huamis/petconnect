require('dotenv').config();
const mongoose = require('mongoose');
const LostFound = require('../models/LostFound');

const connectDB = require('../config/db');

const clearLostFound = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('Starting to clear all lost/found entries...');
    
    // Delete all lost/found entries
    const result = await LostFound.deleteMany({});
    console.log(`✓ Deleted ${result.deletedCount} lost/found entries`);
    
    console.log('\n✅ All lost/found entries cleared successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing lost/found entries:', error);
    process.exit(1);
  }
};

clearLostFound();

