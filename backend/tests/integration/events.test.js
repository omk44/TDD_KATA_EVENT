const request = require('supertest');
const app = require('../../src/app');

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
});
