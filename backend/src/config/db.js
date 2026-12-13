const mongoose = require('mongoose');
const config = require('./env');

let connectionPromise = null;

/**
 * Connects to MongoDB using Mongoose and caches the connection for serverless reuse.
 * @param {string} [uri] Optional MongoDB connection string.
 */
async function connectDB(uri = config.mongoUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri).catch((err) => {
      connectionPromise = null;
      throw err;
    });
  }

  await connectionPromise;
  return mongoose.connection;
}

module.exports = { connectDB };
