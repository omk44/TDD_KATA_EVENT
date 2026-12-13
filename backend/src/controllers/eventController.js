const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Creates a new event (Admin only).
 */
const createEvent = asyncHandler(async (req, res) => {
  const { eventCode } = req.body;
  if (eventCode) {
    const normalizedCode = String(eventCode).trim().toUpperCase();
    const existing = await Event.findOne({ eventCode: normalizedCode });
    if (existing) {
      throw new AppError('Event code already exists', 409);
    }
  }

  const event = await Event.create(req.body);
  res.status(201).json({ event });
});

module.exports = { createEvent };
