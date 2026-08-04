const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;
let isConnected = false;

const connectDB = async (skipAutoSeed = false) => {
  if (isConnected) {
    return;
  }

  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
        console.warn('[MongoDB] No MONGODB_URI configured. Skipping database connection for serverless deployment.');
        return;
      }

      console.log('[MongoDB] No MONGODB_URI configured. Falling back to in-memory MongoDB for local development.');
      mongod = await MongoMemoryServer.create();
      const memoryUri = mongod.getUri();
      await mongoose.connect(memoryUri);
      isConnected = true;
      console.log(`[MongoDB] Connected to In-Memory MongoDB instance at: ${memoryUri}`);
    } else {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      isConnected = true;
      console.log(`[MongoDB] Connected to database: ${mongoose.connection.host}`);

    }

    // Auto-seed initial dataset if database is completely empty (skip when called from seed script directly)
    if (!skipAutoSeed && isConnected) {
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
    if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
      console.warn('[MongoDB] Continuing without a database connection because this is a serverless deployment.');
      return;
    }
    console.log('[MongoDB] Falling back to In-Memory MongoDB for local development.');
    try {
      mongod = await MongoMemoryServer.create();
      const memoryUri = mongod.getUri();
      await mongoose.connect(memoryUri);
      isConnected = true;
      console.log(`[MongoDB] Connected to In-Memory MongoDB instance at: ${memoryUri}`);
    } catch (fallbackErr) {
      console.error('[MongoDB Fallback Error]', fallbackErr.message);
      process.exit(1);
    }
  }

};

module.exports = connectDB;
module.exports.isDbReady = () => isConnected;

