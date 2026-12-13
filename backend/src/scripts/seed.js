const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');

function daysFromNow(days, hour = 19) {
  const date = new Date(Date.now() + days * 86400000);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
}

async function seedDatabase() {
  await connectDB();

  const users = [
    {
      name: 'Demo Admin',
      email: 'admin@eventbook.com',
      password: 'Admin@123',
      role: 'admin',
    },
    {
      name: 'Alex Rivera',
      email: 'user@eventbook.com',
      password: 'User@123',
      role: 'user',
    },
  ];

  for (const userData of users) {
    const existing = await User.findOne({ email: userData.email });
    if (!existing) {
      await User.create(userData);
    }
  }

  const sampleEvents = [
    {
      eventCode: 'EVT-CON-101',
      name: 'Midnight Symphony Live',
      venue: 'Royal Philharmonic Hall',
      category: 'concert',
      dateTime: daysFromNow(5, 20),
      ticketPrice: 75,
      seatsAvailable: 120,
    },
    {
      eventCode: 'EVT-CONF-202',
      name: 'Full-Stack & AI Engineering Summit',
      venue: 'Metro Convention Center',
      category: 'conference',
      dateTime: daysFromNow(10, 9),
      ticketPrice: 149,
      seatsAvailable: 250,
    },
    {
      eventCode: 'EVT-SPT-303',
      name: 'Champions League Derby',
      venue: 'National Grand Stadium',
      category: 'sports',
      dateTime: daysFromNow(14, 18),
      ticketPrice: 95,
      seatsAvailable: 45,
    },
    {
      eventCode: 'EVT-THT-404',
      name: 'The Phantom of Maple Street',
      venue: 'Lyric Grand Theatre',
      category: 'theatre',
      dateTime: daysFromNow(18, 19),
      ticketPrice: 60,
      seatsAvailable: 0,
    },
    {
      eventCode: 'EVT-CON-505',
      name: 'Neon Horizons Indie Festival',
      venue: 'Skyline Amphitheatre',
      category: 'concert',
      dateTime: daysFromNow(24, 17),
      ticketPrice: 45,
      seatsAvailable: 85,
    },
    {
      eventCode: 'EVT-CONF-606',
      name: 'Cloud Architecture Workshop',
      venue: 'Tech Hub Auditorium',
      category: 'conference',
      dateTime: daysFromNow(30, 10),
      ticketPrice: 110,
      seatsAvailable: 60,
    },
  ];

  for (const eventData of sampleEvents) {
    await Event.findOneAndUpdate(
      { eventCode: eventData.eventCode },
      { $setOnInsert: eventData },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded demo admin, demo user, and sample events successfully.');
  await mongoose.connection.close();
}

if (require.main === module) {
  seedDatabase().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = { seedDatabase };
