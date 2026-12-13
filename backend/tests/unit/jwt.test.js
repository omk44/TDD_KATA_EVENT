const { signToken, verifyToken } = require('../../src/utils/jwt');

describe('JWT utility', () => {
  it('signs and verifies a payload containing user id and role', () => {
    const token = signToken({ id: 'user-123', role: 'admin' });
    expect(typeof token).toBe('string');

    const decoded = verifyToken(token);
    expect(decoded.id).toBe('user-123');
    expect(decoded.role).toBe('admin');
  });

  it('throws on invalid or tampered tokens', () => {
    expect(() => verifyToken('invalid.token.value')).toThrow();
  });
});
