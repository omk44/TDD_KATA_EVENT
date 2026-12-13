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
  });
});
