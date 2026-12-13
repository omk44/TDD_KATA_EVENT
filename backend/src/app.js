const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();

const corsOrigin =
  config.clientUrl === '*'
    ? true
    : config.clientUrl.split(',').map((origin) => origin.trim());

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());

// Ensure MongoDB is connected in serverless invocations (tests manage connection via setup.js)
app.use(async (req, res, next) => {
  try {
    if (config.nodeEnv !== 'test') {
      await connectDB();
    }
    return next();
  } catch (err) {
    return next(err);
  }
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Event Booking API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

app.use(errorHandler);

module.exports = app;
