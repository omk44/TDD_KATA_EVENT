const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Books tickets for an upcoming event.
 */
const bookEvent = asyncHandler(async (req, res) => {
  const { tickets } = req.body;
  if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Tickets must be a whole number of at least 1', 400);
  }

  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (new Date(event.dateTime) <= new Date()) {
    throw new AppError('Cannot book tickets for a past or already started event', 400);
  }

  const updatedEvent = await Event.findOneAndUpdate(
    { _id: event._id, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError('Not enough seats available', 400);
  }

  const booking = await Booking.create({
    user: req.user._id,
    event: updatedEvent._id,
    tickets,
    totalPrice: updatedEvent.ticketPrice * tickets,
    bookedAt: new Date(),
    status: 'confirmed',
  });

  res.status(201).json({ booking });
});

/**
 * Lists bookings belonging to the authenticated user.
 */
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('event')
    .sort({ bookedAt: -1 });
  res.status(200).json({ bookings });
});

module.exports = { bookEvent, getMyBookings };
