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

    it('rejects 0, negative, float, or non-numeric ticket counts without altering seats', async () => {
      const { token } = await registerUserAndGetAuth('badcount');
      const event = await Event.create({
        eventCode: 'EVT-BK2',
        name: 'Validation Show',
        venue: 'City Arena',
        category: 'theatre',
        dateTime: futureDate(4),
        ticketPrice: 30,
        seatsAvailable: 12,
      });

      for (const badTickets of [0, -2, 1.5, 'two', null]) {
        const res = await request(app)
          .post(`/api/events/${event._id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: badTickets });

        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/whole number/i);
      }

      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(12);
    });

    it('rejects bookings exceeding seatsAvailable without changing seats', async () => {
      const { token } = await registerUserAndGetAuth('overbook');
      const event = await Event.create({
        eventCode: 'EVT-BK3',
        name: 'Small Room Talk',
        venue: 'Studio',
        category: 'conference',
        dateTime: futureDate(4),
        ticketPrice: 25,
        seatsAvailable: 3,
      });

      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 5 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/not enough seats/i);

      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(3);
    });

    it('rejects bookings for events that have already started or passed', async () => {
      const { token } = await registerUserAndGetAuth('pastbuyer');
      const pastEvent = await Event.create({
        eventCode: 'EVT-PASTBK',
        name: 'Yesterday Concert',
        venue: 'Old Hall',
        category: 'concert',
        dateTime: new Date(Date.now() - 3600000),
        ticketPrice: 50,
        seatsAvailable: 20,
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent._id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/past|already started/i);

      const unchanged = await Event.findById(pastEvent._id);
      expect(unchanged.seatsAvailable).toBe(20);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });

    it('returns only the logged-in user bookings populated with event details', async () => {
      const userA = await registerUserAndGetAuth('alice');
      const userB = await registerUserAndGetAuth('bob');

      const event = await Event.create({
        eventCode: 'EVT-MYBK',
        name: 'Tech Expo',
        venue: 'Hall 1',
        category: 'conference',
        dateTime: futureDate(8),
        ticketPrice: 100,
        seatsAvailable: 50,
      });

      await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userA.token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userB.token}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userA.token}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0].tickets).toBe(2);
      expect(res.body.bookings[0].totalPrice).toBe(200);
      expect(res.body.bookings[0].event.name).toBe('Tech Expo');
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels a booking before event start and restores seats to the event', async () => {
      const { token } = await registerUserAndGetAuth('canceller');
      const event = await Event.create({
        eventCode: 'EVT-CAN1',
        name: 'Cancelable Concert',
        venue: 'Grand Arena',
        category: 'concert',
        dateTime: futureDate(6),
        ticketPrice: 60,
        seatsAvailable: 10,
      });

      const bookRes = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 });

      const bookingId = bookRes.body.booking._id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('cancelled');

      const refreshedEvent = await Event.findById(event._id);
      expect(refreshedEvent.seatsAvailable).toBe(10);
    });
  });
});
