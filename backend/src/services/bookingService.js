const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

/**
 * Books tickets for an upcoming event atomically.
 */
async function createBooking({ userId, eventId, tickets }) {
  if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
    throw new AppError('Tickets must be a whole number of at least 1', 400);
  }

  const event = await Event.findById(eventId);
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

  return Booking.create({
    user: userId,
    event: updatedEvent._id,
    tickets,
    totalPrice: updatedEvent.ticketPrice * tickets,
    bookedAt: new Date(),
    status: 'confirmed',
  });
}

/**
 * Returns all bookings made by a given user, newest first.
 */
async function getUserBookings(userId) {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
}

/**
 * Cancels a confirmed booking owned by the requesting user before event start.
 */
async function cancelUserBooking({ bookingId, userId }) {
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId.toString()) {
    throw new AppError('You can only cancel your own bookings', 403);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Booking is already cancelled', 400);
  }

  if (!booking.event || new Date(booking.event.dateTime) <= new Date()) {
    throw new AppError('Cannot cancel booking after the event has already started', 400);
  }

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { $set: { status: 'cancelled' } },
    { new: true }
  ).populate('event');

  if (!cancelled) {
    throw new AppError('Booking is already cancelled', 400);
  }

  await Event.findByIdAndUpdate(booking.event._id, {
    $inc: { seatsAvailable: booking.tickets },
  });

  return cancelled;
}

module.exports = { createBooking, getUserBookings, cancelUserBooking };
