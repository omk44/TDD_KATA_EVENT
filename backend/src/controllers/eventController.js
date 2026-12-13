const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Validates and normalizes event input fields.
 */
function validateEventFields(payload, isPartial = false) {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = payload;

  if (!isPartial && (!eventCode || !name || !venue || !category || !dateTime)) {
    throw new AppError('eventCode, name, venue, category, and dateTime are required', 400);
  }

  if (dateTime !== undefined) {
    const parsedDate = new Date(dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('dateTime must be a valid date and time', 400);
    }
  }

  if (ticketPrice !== undefined && (typeof ticketPrice !== 'number' || ticketPrice < 0)) {
    throw new AppError('ticketPrice must be a non-negative number', 400);
  }

  if (
    seatsAvailable !== undefined &&
    (typeof seatsAvailable !== 'number' || !Number.isInteger(seatsAvailable) || seatsAvailable < 0)
  ) {
    throw new AppError('seatsAvailable must be a non-negative whole integer', 400);
  }
}

/**
 * Creates a new event (Admin only).
 */
const createEvent = asyncHandler(async (req, res) => {
  validateEventFields(req.body, false);

  const { eventCode } = req.body;
  const normalizedCode = String(eventCode).trim().toUpperCase();
  const existing = await Event.findOne({ eventCode: normalizedCode });
  if (existing) {
    throw new AppError('Event code already exists', 409);
  }

  const event = await Event.create(req.body);
  res.status(201).json({ event });
});

/**
 * Lists all upcoming events ordered chronologically.
 * Admins may pass ?includePast=true to also inspect past events.
 */
const getUpcomingEvents = asyncHandler(async (req, res) => {
  const includePast = req.query.includePast === 'true' && req.user.role === 'admin';
  const filter = includePast ? {} : { dateTime: { $gt: new Date() } };
  const events = await Event.find(filter).sort({ dateTime: 1 });
  res.status(200).json({ events });
});

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Searches upcoming events by name and venue.
 */
const searchEvents = asyncHandler(async (req, res) => {
  const { name, venue } = req.query;
  const filter = { dateTime: { $gt: new Date() } };

  if (name) {
    filter.name = { $regex: escapeRegex(name.trim()), $options: 'i' };
  }
  if (venue) {
    filter.venue = { $regex: escapeRegex(venue.trim()), $options: 'i' };
  }

  const events = await Event.find(filter).sort({ dateTime: 1 });
  res.status(200).json({ events });
});

module.exports = { createEvent, getUpcomingEvents, searchEvents, validateEventFields };
