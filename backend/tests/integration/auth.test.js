const request = require('supertest');
const app = require('../../src/app');

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a JWT token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toMatchObject({
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'user',
      });
      expect(res.body.user.password).toBeUndefined();
    });

    it('rejects duplicate email registration with 409 conflict', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Jane Two',
        email: 'JANE@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/email/i);
    });

    it('rejects missing required fields or weak password with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'bad@example.com',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('assigns admin role only when matching adminCode is provided', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'Password123!',
        adminCode: process.env.ADMIN_SECRET,
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('admin');
    });
  });
});
