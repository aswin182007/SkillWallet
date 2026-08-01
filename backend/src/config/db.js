const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async (skipAutoSeed = false) => {
  try {
    let uri = process.env.MONGODB_URI;
    let isConnected = false;

    // Attempt connecting to explicit MongoDB URI first with short timeout
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
      console.log(`[MongoDB] Connected to local database: ${mongoose.connection.host}`);
      isConnected = true;
    } catch (err) {
      console.log('[MongoDB] Local instance not reached, initializing MongoDB Memory Server fallback...');
    }

    // Fallback to in-memory database for seamless plug-and-play development/testing
    if (!isConnected) {
      mongod = await MongoMemoryServer.create();
      const memoryUri = mongod.getUri();
      await mongoose.connect(memoryUri);
      console.log(`[MongoDB] Connected to In-Memory MongoDB instance at: ${memoryUri}`);
    }

    // Auto-seed initial dataset if database is completely empty (skip when called from seed script directly)
    if (!skipAutoSeed) {
      const User = require('../models/User');
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('[MongoDB] Empty database detected. Auto-seeding initial demo data...');
        const seedData = require('../seed');
        await seedData();
      }
    }

  } catch (error) {
    console.error('[MongoDB Error] Database connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

