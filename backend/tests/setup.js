const mongoose = require('mongoose');

const TEST_URI = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/event_booking_test';

beforeAll(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key';
  process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
  process.env.ADMIN_SECRET = process.env.ADMIN_SECRET || 'TEST_ADMIN_SECRET';
  await mongoose.connect(TEST_URI);
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  const deletions = Object.values(collections).map((collection) => collection.deleteMany({}));
  await Promise.all(deletions);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});
