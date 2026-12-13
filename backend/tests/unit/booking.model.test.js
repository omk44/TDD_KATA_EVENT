const mongoose = require('mongoose');
const Booking = require('../../src/models/Booking');

describe('Booking Model', () => {
  it('creates a booking with default status confirmed and bookedAt timestamp', async () => {
    const booking = await Booking.create({
      user: new mongoose.Types.ObjectId(),
      event: new mongoose.Types.ObjectId(),
      tickets: 3,
      totalPrice: 150,
    });

    expect(booking.status).toBe('confirmed');
    expect(booking.bookedAt).toBeInstanceOf(Date);
    expect(booking.tickets).toBe(3);
    expect(booking.totalPrice).toBe(150);
  });

  it('rejects tickets less than 1 or invalid status values', async () => {
    await expect(
      Booking.create({
        user: new mongoose.Types.ObjectId(),
        event: new mongoose.Types.ObjectId(),
        tickets: 0,
        totalPrice: 0,
      })
    ).rejects.toThrow();

    await expect(
      Booking.create({
        user: new mongoose.Types.ObjectId(),
        event: new mongoose.Types.ObjectId(),
        tickets: 2,
        totalPrice: 100,
        status: 'pending',
      })
    ).rejects.toThrow();
  });
});
