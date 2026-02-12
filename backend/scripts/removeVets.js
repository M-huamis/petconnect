require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Vet = require('../models/Vet');
const User = require('../models/User');

async function run() {
  try {
    await connectDB();

    const vets = await Vet.find().select('_id user');
    if (vets.length === 0) {
      console.log('No vet profiles found. Nothing to delete.');
      return process.exit(0);
    }

    const vetIds = vets.map(v => v._id);
    const vetUserIds = vets
      .map(v => v.user)
      .filter(Boolean)
      .map(id => id.toString());

    const vetUsers = await User.find({ role: 'vet' }).select('_id');
    const vetUsersIdsFromRole = vetUsers.map(u => u._id.toString());

    const allUserIds = Array.from(new Set([...vetUserIds, ...vetUsersIdsFromRole]));

    console.log(`Found ${vetIds.length} vet profile(s) and ${allUserIds.length} vet user account(s).`);
    console.log('Deleting vet profiles...');
    await Vet.deleteMany({ _id: { $in: vetIds } });

    if (allUserIds.length > 0) {
      console.log('Deleting vet user accounts...');
      await User.deleteMany({ _id: { $in: allUserIds } });
    }

    console.log('Vet profiles and accounts removed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to clean vet data:', err);
    process.exit(1);
  }
}

run();

