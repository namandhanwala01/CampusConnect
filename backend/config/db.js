// backend/config/db.js
// MongoDB connection module using Mongoose
// NOTE: This module only defines the connection logic.
// The actual connection is initiated in server.js only when MONGODB_URI is provided.
// You must configure your .env file with a valid MONGODB_URI before the connection will succeed.

const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'YOUR_MONGODB_CONNECTION_STRING') {
    console.warn(
      '\n⚠️  MONGODB_URI is not configured.\n' +
      '   The server will start, but all database-dependent endpoints will return errors.\n' +
      '   To connect:\n' +
      '   1. Copy backend/.env.example to backend/.env\n' +
      '   2. Replace YOUR_MONGODB_CONNECTION_STRING with your MongoDB Atlas URI\n' +
      '   3. Restart the backend server\n'
    );
    return;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });

    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    mongoose.connection.on('disconnected', () => {
      isConnected = false;
      console.warn('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
      isConnected = false;
    });

  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    // Do NOT exit the process — allow the server to run without DB
    // so the user can fix the connection string and restart
  }
};

const getConnectionStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    status: states[mongoose.connection.readyState] || 'unknown',
    readyState: mongoose.connection.readyState,
    isConnected: mongoose.connection.readyState === 1,
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
  };
};

module.exports = { connectDB, getConnectionStatus };
