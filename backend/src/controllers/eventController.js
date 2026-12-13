const Event = require('../models/Event');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Creates a new event (Admin only).
 */
const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create(req.body);
  res.status(201).json({ event });
});

module.exports = { createEvent };
