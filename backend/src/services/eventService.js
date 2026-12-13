const Event = require('../models/Event');
const AppError = require('../utils/AppError');

/**
 * Escapes special RegExp characters in user search strings.
 */
function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates event payload fields for create or partial update.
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
 * Builds a MongoDB filter object for searching upcoming events.
 */
function buildSearchFilter(query) {
  const { name, venue, category, startDate, endDate, minPrice, maxPrice } = query;
  const now = new Date();
  const filter = { dateTime: { $gt: now } };

  if (name) {
    filter.name = { $regex: escapeRegex(name.trim()), $options: 'i' };
  }
  if (venue) {
    filter.venue = { $regex: escapeRegex(venue.trim()), $options: 'i' };
  }
  if (category) {
    filter.category = String(category).trim().toLowerCase();
  }
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime())) {
      filter.dateTime.$gte = start > now ? start : now;
    }
  }
  if (endDate) {
    const end = new Date(endDate);
    if (!Number.isNaN(end.getTime())) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(endDate).trim())) {
        end.setUTCHours(23, 59, 59, 999);
      }
      filter.dateTime.$lte = end;
    }
  }
  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) {
      filter.ticketPrice = { ...filter.ticketPrice, $gte: min };
    }
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) {
      filter.ticketPrice = { ...filter.ticketPrice, $lte: max };
    }
  }

  return filter;
}

async function createEvent(payload) {
  validateEventFields(payload, false);

  const normalizedCode = String(payload.eventCode).trim().toUpperCase();
  const existing = await Event.findOne({ eventCode: normalizedCode });
  if (existing) {
    throw new AppError('Event code already exists', 409);
  }

  return Event.create(payload);
}

async function listUpcomingEvents({ includePast = false } = {}) {
  const filter = includePast ? {} : { dateTime: { $gt: new Date() } };
  return Event.find(filter).sort({ dateTime: 1 });
}

async function searchUpcomingEvents(query) {
  const filter = buildSearchFilter(query);
  return Event.find(filter).sort({ dateTime: 1 });
}

async function updateEvent(eventId, payload) {
  validateEventFields(payload, true);

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (payload.eventCode) {
    const normalizedCode = String(payload.eventCode).trim().toUpperCase();
    const conflict = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: eventId },
    });
    if (conflict) {
      throw new AppError('Event code already exists', 409);
    }
  }

  Object.assign(event, payload);
  await event.save();
  return event;
}

async function deleteEvent(eventId) {
  const event = await Event.findByIdAndDelete(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }
  return event;
}

async function addSeats(eventId, seats) {
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) {
    throw new AppError('Seats must be a whole number of at least 1', 400);
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { new: true }
  );

  if (!event) {
    throw new AppError('Event not found', 404);
  }

  return event;
}

module.exports = {
  validateEventFields,
  buildSearchFilter,
  createEvent,
  listUpcomingEvents,
  searchUpcomingEvents,
  updateEvent,
  deleteEvent,
  addSeats,
};
