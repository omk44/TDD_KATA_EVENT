const User = require('../../src/models/User');
const { signToken } = require('../../src/utils/jwt');
const { authenticate, requireAdmin } = require('../../src/middleware/authMiddleware');

describe('Auth Middleware - authenticate', () => {
  it('calls next with 401 error when Authorization header is missing', async () => {
    const req = { headers: {} };
    const next = jest.fn();

    await authenticate(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  it('calls next with 401 error when token is invalid', async () => {
    const req = { headers: { authorization: 'Bearer invalid.jwt.token' } };
    const next = jest.fn();

    await authenticate(req, {}, next);

    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  it('attaches authenticated user to req.user for valid token', async () => {
    const user = await User.create({
      name: 'Auth User',
      email: 'authuser@example.com',
      password: 'Password123!',
    });
    const token = signToken({ id: user._id.toString(), role: user.role });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();

    await authenticate(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toBeDefined();
    expect(req.user.email).toBe('authuser@example.com');
  });
});

describe('Auth Middleware - requireAdmin', () => {
  it('calls next with 403 error for non-admin users', () => {
    const req = { user: { role: 'user' } };
    const next = jest.fn();

    requireAdmin(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
  });

  it('calls next without error for admin users', () => {
    const req = { user: { role: 'admin' } };
    const next = jest.fn();

    requireAdmin(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });
});
