const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/bookingService');

/**
 * Books tickets for an upcoming event.
 */
const bookEvent = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking({
    userId: req.user._id,
    eventId: req.params.id,
    tickets: req.body.tickets,
  });
  res.status(201).json({ booking });
});

/**
 * Lists bookings belonging to the authenticated user.
 */
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getUserBookings(req.user._id);
  res.status(200).json({ bookings });
});

/**
 * Cancels a confirmed booking and restores tickets to the event.
 */
const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelUserBooking({
    bookingId: req.params.id,
    userId: req.user._id,
  });
  res.status(200).json({ booking });
});

module.exports = { bookEvent, getMyBookings, cancelBooking };
