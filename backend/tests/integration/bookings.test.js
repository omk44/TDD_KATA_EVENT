const request = require('supertest');
const app = require('../../src/app');
const Event = require('../../src/models/Event');

async function registerUserAndGetAuth(label = 'user', isAdmin = false) {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: `${label} User`,
      email: `${label}-${unique}@example.com`,
      password: 'Password123!',
      ...(isAdmin ? { adminCode: process.env.ADMIN_SECRET } : {}),
    });
  return res.body;
}

function futureDate(daysAhead = 5) {
  return new Date(Date.now() + daysAhead * 86400000).toISOString();
}

describe('Bookings API', () => {
  describe('POST /api/events/:id/book', () => {
    it('rejects unauthenticated booking requests with 401', async () => {
      const res = await request(app)
        .post('/api/events/507f1f77bcf86cd799439011/book')
        .send({ tickets: 2 });
      expect(res.status).toBe(401);
    });

    it('books tickets, records totalPrice and bookedAt, and decrements seatsAvailable', async () => {
      const { token, user } = await registerUserAndGetAuth('buyer');
      const event = await Event.create({
        eventCode: 'EVT-BK1',
        name: 'Symphony Live',
        venue: 'Opera House',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 45,
        seatsAvailable: 10,
      });

      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        user: user._id,
        event: event._id.toString(),
        tickets: 2,
        totalPrice: 90,
        status: 'confirmed',
      });
      expect(res.body.booking.bookedAt).toBeDefined();

      const updatedEvent = await Event.findById(event._id);
      expect(updatedEvent.seatsAvailable).toBe(8);
    });
  });
});
