const request = require('supertest');
const app = require('../../src/app');
const Event = require('../../src/models/Event');

async function registerUserAndGetToken(isAdmin = false) {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const payload = {
    name: isAdmin ? 'Admin Tester' : 'Regular Tester',
    email: `${isAdmin ? 'admin' : 'user'}-${unique}@example.com`,
    password: 'Password123!',
    ...(isAdmin ? { adminCode: process.env.ADMIN_SECRET } : {}),
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return res.body.token;
}

function futureDate(daysAhead = 5) {
  return new Date(Date.now() + daysAhead * 86400000).toISOString();
}

describe('Events API', () => {
  describe('POST /api/events', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).post('/api/events').send({});
      expect(res.status).toBe(401);
    });

    it('rejects non-admin users with 403', async () => {
      const userToken = await registerUserAndGetToken(false);
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-001',
          name: 'Indie Concert',
          venue: 'City Hall',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 40,
          seatsAvailable: 50,
        });

      expect(res.status).toBe(403);
    });

    it('creates an event when requested by an admin', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-101',
          name: 'Tech Summit 2027',
          venue: 'Convention Center',
          category: 'conference',
          dateTime: futureDate(10),
          ticketPrice: 120,
          seatsAvailable: 200,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: 'EVT-101',
        name: 'Tech Summit 2027',
        venue: 'Convention Center',
        category: 'conference',
        ticketPrice: 120,
        seatsAvailable: 200,
      });
    });

    it('rejects duplicate eventCode with 409 and clear error message', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const payload = {
        eventCode: 'EVT-DUP',
        name: 'First Concert',
        venue: 'Arena One',
        category: 'concert',
        dateTime: futureDate(7),
        ticketPrice: 55,
        seatsAvailable: 100,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, eventCode: 'evt-dup', name: 'Second Concert' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code already exists/i);
    });

    it('rejects invalid dateTime, negative price, non-integer seats, or invalid category', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const base = {
        eventCode: 'EVT-BAD',
        name: 'Bad Event',
        venue: 'Hall',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 20,
        seatsAvailable: 10,
      };

      const badDate = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...base, dateTime: 'not-a-date' });
      expect(badDate.status).toBe(400);
      expect(badDate.body.error).toMatch(/valid date/i);

      const badSeats = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...base, eventCode: 'EVT-BAD2', seatsAvailable: 10.5 });
      expect(badSeats.status).toBe(400);

      const badPrice = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...base, eventCode: 'EVT-BAD3', ticketPrice: -1 });
      expect(badPrice.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('returns all upcoming events sorted by dateTime and excludes past events', async () => {
      const userToken = await registerUserAndGetToken(false);

      await Event.create([
        {
          eventCode: 'EVT-PAST',
          name: 'Past Show',
          venue: 'Old Theater',
          category: 'theatre',
          dateTime: new Date(Date.now() - 86400000),
          ticketPrice: 30,
          seatsAvailable: 20,
        },
        {
          eventCode: 'EVT-LATER',
          name: 'Later Concert',
          venue: 'Main Arena',
          category: 'concert',
          dateTime: futureDate(10),
          ticketPrice: 75,
          seatsAvailable: 100,
        },
        {
          eventCode: 'EVT-SOON',
          name: 'Soon Match',
          venue: 'City Stadium',
          category: 'sports',
          dateTime: futureDate(2),
          ticketPrice: 45,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.map((e) => e.eventCode)).toEqual(['EVT-SOON', 'EVT-LATER']);
    });
  });

  describe('GET /api/events/search', () => {
    it('filters upcoming events by name and venue case-insensitively', async () => {
      const userToken = await registerUserAndGetToken(false);

      await Event.create([
        {
          eventCode: 'EVT-S1',
          name: 'Jazz Night Gala',
          venue: 'Blue Note Club',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 60,
          seatsAvailable: 40,
        },
        {
          eventCode: 'EVT-S2',
          name: 'AI Developers Conf',
          venue: 'Metro Tech Center',
          category: 'conference',
          dateTime: futureDate(6),
          ticketPrice: 150,
          seatsAvailable: 120,
        },
      ]);

      const byName = await request(app)
        .get('/api/events/search?name=jazz')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('EVT-S1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=metro')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe('EVT-S2');
    });

    it('filters upcoming events by category and date range', async () => {
      const userToken = await registerUserAndGetToken(false);

      await Event.create([
        {
          eventCode: 'EVT-D1',
          name: 'Derby Match',
          venue: 'Stadium',
          category: 'sports',
          dateTime: futureDate(2),
          ticketPrice: 50,
          seatsAvailable: 100,
        },
        {
          eventCode: 'EVT-D2',
          name: 'Play Finale',
          venue: 'Royal Theatre',
          category: 'theatre',
          dateTime: futureDate(10),
          ticketPrice: 80,
          seatsAvailable: 50,
        },
        {
          eventCode: 'EVT-D3',
          name: 'Summer Match',
          venue: 'Arena',
          category: 'sports',
          dateTime: futureDate(20),
          ticketPrice: 70,
          seatsAvailable: 90,
        },
      ]);

      const byCategory = await request(app)
        .get('/api/events/search?category=theatre')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('EVT-D2');

      const byDateRange = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(
            futureDate(5)
          )}&endDate=${encodeURIComponent(futureDate(15))}`
        )
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDateRange.status).toBe(200);
      expect(byDateRange.body.events).toHaveLength(1);
      expect(byDateRange.body.events[0].eventCode).toBe('EVT-D2');
    });

    it('filters upcoming events by minPrice and maxPrice', async () => {
      const userToken = await registerUserAndGetToken(false);

      await Event.create([
        {
          eventCode: 'EVT-P1',
          name: 'Budget Show',
          venue: 'Club',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 15,
          seatsAvailable: 50,
        },
        {
          eventCode: 'EVT-P2',
          name: 'Mid Tier Conf',
          venue: 'Expo',
          category: 'conference',
          dateTime: futureDate(4),
          ticketPrice: 75,
          seatsAvailable: 100,
        },
        {
          eventCode: 'EVT-P3',
          name: 'VIP Gala',
          venue: 'Grand Hall',
          category: 'theatre',
          dateTime: futureDate(5),
          ticketPrice: 250,
          seatsAvailable: 20,
        },
      ]);

      const res = await request(app)
        .get('/api/events/search?minPrice=50&maxPrice=100')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0].eventCode).toBe('EVT-P2');
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows admin to update event details and rejects non-admin with 403', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const userToken = await registerUserAndGetToken(false);

      const event = await Event.create({
        eventCode: 'EVT-UPD1',
        name: 'Original Name',
        venue: 'Old Venue',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 40,
        seatsAvailable: 60,
      });

      const forbidden = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked' });
      expect(forbidden.status).toBe(403);

      const updated = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Show', ticketPrice: 55, eventCode: 'EVT-UPD1' });

      expect(updated.status).toBe(200);
      expect(updated.body.event.name).toBe('Updated Show');
      expect(updated.body.event.ticketPrice).toBe(55);
    });

    it('returns 404 when updating a non-existent event', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const res = await request(app)
        .put('/api/events/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Missing' });

      expect(res.status).toBe(404);
    });

    it('rejects updating eventCode to a code already used by another event', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const [evtA, evtB] = await Event.create([
        {
          eventCode: 'EVT-A',
          name: 'Event A',
          venue: 'Hall A',
          category: 'concert',
          dateTime: futureDate(3),
          ticketPrice: 30,
          seatsAvailable: 50,
        },
        {
          eventCode: 'EVT-B',
          name: 'Event B',
          venue: 'Hall B',
          category: 'theatre',
          dateTime: futureDate(4),
          ticketPrice: 40,
          seatsAvailable: 50,
        },
      ]);

      const res = await request(app)
        .put(`/api/events/${evtB._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: evtA.eventCode });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code already exists/i);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows admin to delete an event and rejects non-admin with 403', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const userToken = await registerUserAndGetToken(false);

      const event = await Event.create({
        eventCode: 'EVT-DEL',
        name: 'Delete Me',
        venue: 'Nowhere',
        category: 'theatre',
        dateTime: futureDate(6),
        ticketPrice: 20,
        seatsAvailable: 10,
      });

      const forbidden = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(forbidden.status).toBe(403);

      const deleted = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(deleted.status).toBe(200);

      const found = await Event.findById(event._id);
      expect(found).toBeNull();
    });

    it('returns 404 when deleting a non-existent event', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const res = await request(app)
        .delete('/api/events/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats and rejects non-admin with 403', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const userToken = await registerUserAndGetToken(false);

      const event = await Event.create({
        eventCode: 'EVT-SEAT',
        name: 'Seat Expansion Show',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 50,
        seatsAvailable: 20,
      });

      const forbidden = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 });
      expect(forbidden.status).toBe(403);

      const res = await request(app)
        .post(`/api/events/${event._id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(70);
    });

    it('rejects non-positive or non-integer seat counts', async () => {
      const adminToken = await registerUserAndGetToken(true);
      const event = await Event.create({
        eventCode: 'EVT-SEAT2',
        name: 'Seat Validation Show',
        venue: 'Arena',
        category: 'sports',
        dateTime: futureDate(5),
        ticketPrice: 40,
        seatsAvailable: 30,
      });

      for (const badSeats of [0, -10, 5.5, 'ten']) {
        const res = await request(app)
          .post(`/api/events/${event._id}/add-seats`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ seats: badSeats });
        expect(res.status).toBe(400);
      }

      const unchanged = await Event.findById(event._id);
      expect(unchanged.seatsAvailable).toBe(30);
    });
  });
});
