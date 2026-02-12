/**
 * Migration script to fix email index
 * Removes the old unique index on email only
 * Keeps the compound unique index on email + role
 * This allows the same email to be used for different roles
 */

require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/petconnect';

async function fixEmailIndex() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Get current indexes
    console.log('\n📋 Current indexes:');
    const indexes = await usersCollection.indexes();
    indexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)} ${idx.unique ? '(unique)' : ''}`);
    });

    // Check if old email_1 index exists
    const emailIndex = indexes.find(idx => idx.name === 'email_1' && Object.keys(idx.key).length === 1);
    
    if (emailIndex) {
      console.log('\n🗑️  Removing old unique index on email only (email_1)...');
      await usersCollection.dropIndex('email_1');
      console.log('✅ Successfully removed email_1 index');
    } else {
      console.log('\n✅ Old email_1 index not found (already removed)');
    }

    // Verify compound index exists
    const compoundIndex = indexes.find(idx => 
      idx.name === 'email_1_role_1' && 
      idx.key.email === 1 && 
      idx.key.role === 1
    );

    if (compoundIndex) {
      console.log('✅ Compound index (email + role) exists and is correct');
    } else {
      console.log('⚠️  Creating compound index (email + role)...');
      await usersCollection.createIndex({ email: 1, role: 1 }, { unique: true, name: 'email_1_role_1' });
      console.log('✅ Created compound index (email + role)');
    }

    // Show final indexes
    console.log('\n📋 Final indexes:');
    const finalIndexes = await usersCollection.indexes();
    finalIndexes.forEach(idx => {
      console.log(`  - ${idx.name}: ${JSON.stringify(idx.key)} ${idx.unique ? '(unique)' : ''}`);
    });

    console.log('\n✅ Migration completed successfully!');
    console.log('✅ Same email can now be used for different roles');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

fixEmailIndex();


