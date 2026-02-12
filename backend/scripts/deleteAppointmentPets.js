const mongoose = require('mongoose');
require('dotenv').config();

const Pet = require('../models/Pet');
const PetHealthRecord = require('../models/PetHealthRecord');
const Appointment = require('../models/Appointment');

async function deleteAppointmentPets() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/petconnect');
    console.log('Connected to MongoDB');

    // Find all appointment pets
    // These are pets that:
    // 1. Have isAppointmentPet: true, OR
    // 2. Don't have price, no images, minimal description (likely appointment pets)
    const appointmentPets = await Pet.find({
      $or: [
        { isAppointmentPet: true },
        {
          // Pets with no price, no images, and minimal data
          $or: [
            { price: { $exists: false } },
            { price: null },
            { price: 0 }
          ],
          $or: [
            { images: { $exists: false } },
            { images: { $size: 0 } },
            { images: [] }
          ],
          $or: [
            { description: { $exists: false } },
            { description: '' },
            { description: null }
          ],
          // Exclude pets that have proper listing data
          $or: [
            { species: { $exists: false } },
            { species: '' },
            { species: null }
          ],
          $or: [
            { breed: { $exists: false } },
            { breed: '' },
            { breed: null }
          ]
        }
      ]
    }).populate('listedBy', 'name email role');

    console.log(`\nFound ${appointmentPets.length} appointment pets to delete:`);
    appointmentPets.forEach(pet => {
      console.log(`- ${pet.name} (ID: ${pet._id}, Owner: ${pet.listedBy?.name || 'Unknown'}, isAppointmentPet: ${pet.isAppointmentPet || false})`);
    });

    if (appointmentPets.length === 0) {
      console.log('\nNo appointment pets found to delete.');
      await mongoose.disconnect();
      return;
    }

    // Get pet IDs
    const petIds = appointmentPets.map(pet => pet._id);

    // Delete related health records first
    const healthRecordsResult = await PetHealthRecord.deleteMany({ 
      pet: { $in: petIds } 
    });
    console.log(`\nDeleted ${healthRecordsResult.deletedCount} health records`);

    // Delete the pets
    const deleteResult = await Pet.deleteMany({ _id: { $in: petIds } });
    console.log(`\nDeleted ${deleteResult.deletedCount} appointment pets successfully!`);

    // List any appointments that reference these pets (just for info)
    const appointmentsWithThesePets = await Appointment.find({
      petName: { $in: appointmentPets.map(p => p.name) }
    }).select('petName user vet date status').limit(10);
    
    if (appointmentsWithThesePets.length > 0) {
      console.log(`\nNote: Found ${appointmentsWithThesePets.length} appointments that reference these pet names.`);
      console.log('Appointments will remain (they only store petName as string, not pet reference).');
    }

    await mongoose.disconnect();
    console.log('\nDone!');
  } catch (err) {
    console.error('Error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Run the script
deleteAppointmentPets();

