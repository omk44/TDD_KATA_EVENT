const User = require('../../src/models/User');

describe('User Model', () => {
  it('hashes the password before saving and defaults role to user', async () => {
    const user = await User.create({
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(user.role).toBe('user');
    expect(user.password).not.toBe('Password123!');
    expect(user.toJSON().password).toBeUndefined();
    expect(await user.comparePassword('Password123!')).toBe(true);
    expect(await user.comparePassword('WrongPassword')).toBe(false);
  });

  it('requires name, email, and password', async () => {
    const user = new User({});
    await expect(user.save()).rejects.toThrow();
  });

  it('rejects invalid roles outside user and admin', async () => {
    const user = new User({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'Password123!',
      role: 'superadmin',
    });
    await expect(user.save()).rejects.toThrow();
  });
});
