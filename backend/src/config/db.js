const mongoose = require('mongoose');
const config = require('./env');

/**
 * Connects to MongoDB using Mongoose.
 * @param {string} [uri] Optional MongoDB connection string.
 */
async function connectDB(uri = config.mongoUri) {
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = { connectDB };
