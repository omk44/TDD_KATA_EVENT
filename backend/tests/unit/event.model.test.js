const Event = require('../../src/models/Event');

describe('Event Model', () => {
  const validPayload = {
    eventCode: 'EVT-101',
    name: 'Rock Night Live',
    venue: 'Grand Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 49.99,
    seatsAvailable: 100,
  };

  it('creates an event with all required fields', async () => {
    const event = await Event.create(validPayload);
    expect(event.eventCode).toBe('EVT-101');
    expect(event.name).toBe('Rock Night Live');
    expect(event.category).toBe('concert');
    expect(event.seatsAvailable).toBe(100);
  });

  it('rejects missing required fields and negative prices or seats', async () => {
    await expect(Event.create({ name: 'Incomplete' })).rejects.toThrow();

    await expect(
      Event.create({ ...validPayload, eventCode: 'EVT-102', ticketPrice: -5 })
    ).rejects.toThrow();

    await expect(
      Event.create({ ...validPayload, eventCode: 'EVT-103', seatsAvailable: -1 })
    ).rejects.toThrow();
  });

  it('rejects unsupported event categories', async () => {
    await expect(
      Event.create({ ...validPayload, eventCode: 'EVT-104', category: 'hackathon' })
    ).rejects.toThrow();
  });

  it('normalizes eventCode to uppercase and category to lowercase', async () => {
    const event = await Event.create({
      ...validPayload,
      eventCode: ' evt-200 ',
      category: 'Concert',
    });

    expect(event.eventCode).toBe('EVT-200');
    expect(event.category).toBe('concert');
  });
});
