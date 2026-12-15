const mongoose = require('mongoose');
require('dotenv').config();

async function connectDatabase() {
  console.log('Kiem tra DB_URL:', !!process.env.DB_URL);

  if (!process.env.DB_URL) {
    throw new Error('Khong tim thay DB_URL');
  }

  try {
    await mongoose.connect(process.env.DB_URL, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });

    console.log('Da ket noi MongoDB.');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
}

module.exports = connectDatabase;
