const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Books tickets for an upcoming event.
 */
const bookEvent = asyncHandler(async (req, res) => {
  const { tickets } = req.body;
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  event.seatsAvailable -= tickets;
  await event.save();

  const booking = await Booking.create({
    user: req.user._id,
    event: event._id,
    tickets,
    totalPrice: event.ticketPrice * tickets,
    bookedAt: new Date(),
    status: 'confirmed',
  });

  res.status(201).json({ booking });
});

module.exports = { bookEvent };
