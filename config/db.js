const mongoose = require('mongoose');

let isConnected = false;
let connectPromise = null;

const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState === 1) {
    return;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.warn('⚠️ Warning: MONGO_URI is not set in environment variables.');
    return;
  }

  try {
    if (!connectPromise) {
      connectPromise = mongoose.connect(mongoUri, {
        dbName: process.env.MONGO_DB_NAME || 'tailorconnect',
        serverSelectionTimeoutMS: 15000,
      });
    }
    const conn = await connectPromise;
    isConnected = true;
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    connectPromise = null;
    console.error(`MongoDB connection error: ${err.message}`);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  }
};

module.exports = connectDB;
