const asyncHandler = require('../utils/asyncHandler');
const eventService = require('../services/eventService');

/**
 * Creates a new event (Admin only).
 */
const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({ event });
});

/**
 * Lists all upcoming events ordered chronologically.
 */
const getUpcomingEvents = asyncHandler(async (req, res) => {
  const includePast = req.query.includePast === 'true' && req.user.role === 'admin';
  const events = await eventService.listUpcomingEvents({ includePast });
  res.status(200).json({ events });
});

/**
 * Searches upcoming events by name, venue, category, date range, and price range.
 */
const searchEvents = asyncHandler(async (req, res) => {
  const events = await eventService.searchUpcomingEvents(req.query);
  res.status(200).json({ events });
});

/**
 * Updates an existing event (Admin only).
 */
const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json({ event });
});

/**
 * Deletes an event by ID (Admin only).
 */
const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.status(200).json({ message: 'Event deleted successfully' });
});

/**
 * Adds extra seats to an existing event (Admin only).
 */
const addSeats = asyncHandler(async (req, res) => {
  const event = await eventService.addSeats(req.params.id, req.body.seats);
  res.status(200).json({ event });
});

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
};
