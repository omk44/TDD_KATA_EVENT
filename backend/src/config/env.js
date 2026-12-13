const dotenv = require('dotenv');

dotenv.config();

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/event_booking_db',
  jwtSecret: process.env.JWT_SECRET || 'event-booking-dev-secret-key-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminSecret: process.env.ADMIN_SECRET || 'EVENTBOOK_ADMIN_2026',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

module.exports = config;
