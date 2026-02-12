require('dotenv').config();
const mongoose = require('mongoose');
const Pet = require('../models/Pet');
const Service = require('../models/Service');
const Product = require('../models/Product');
const PetInquiry = require('../models/PetInquiry');
const Order = require('../models/Order');
const Booking = require('../models/Booking');

const connectDB = require('../config/db');

const clearData = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('Starting to clear pets, services, products, and orders...');
    
    // Delete all pets
    const petsResult = await Pet.deleteMany({});
    console.log(`✓ Deleted ${petsResult.deletedCount} pets`);
    
    // Delete all services
    const servicesResult = await Service.deleteMany({});
    console.log(`✓ Deleted ${servicesResult.deletedCount} services`);
    
    // Delete all products
    const productsResult = await Product.deleteMany({});
    console.log(`✓ Deleted ${productsResult.deletedCount} products`);
    
    // Delete all pet inquiries (orders from delivery form)
    const inquiriesResult = await PetInquiry.deleteMany({});
    console.log(`✓ Deleted ${inquiriesResult.deletedCount} inquiries/orders`);
    
    // Delete all orders (from cart checkout)
    const ordersResult = await Order.deleteMany({});
    console.log(`✓ Deleted ${ordersResult.deletedCount} orders`);
    
    // Delete all bookings
    const bookingsResult = await Booking.deleteMany({});
    console.log(`✓ Deleted ${bookingsResult.deletedCount} bookings`);
    
    console.log('\n✅ All data cleared successfully!');
    const total = petsResult.deletedCount + servicesResult.deletedCount + productsResult.deletedCount + 
                  inquiriesResult.deletedCount + ordersResult.deletedCount + bookingsResult.deletedCount;
    console.log(`Total deleted: ${total} items`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    process.exit(1);
  }
};

clearData();

