import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AdminEventsPage from '../pages/AdminEventsPage';

const mockList = vi.fn();
const mockCreate = vi.fn();
const mockUpdate = vi.fn();
const mockRemove = vi.fn();
const mockAddSeats = vi.fn();

vi.mock('../api/client', () => ({
  eventsApi: {
    list: (...args) => mockList(...args),
    create: (...args) => mockCreate(...args),
    update: (...args) => mockUpdate(...args),
    remove: (...args) => mockRemove(...args),
    addSeats: (...args) => mockAddSeats(...args),
  },
}));

describe('AdminEventsPage', () => {
  it('renders events table and supports creating a new event and adding seats', async () => {
    const existing = {
      _id: 'evt-1',
      eventCode: 'EVT-101',
      name: 'Existing Concert',
      venue: 'Main Arena',
      category: 'concert',
      dateTime: '2027-05-10T18:00:00.000Z',
      ticketPrice: 80,
      seatsAvailable: 25,
    };

    mockList.mockResolvedValueOnce({ events: [existing] });
    mockCreate.mockResolvedValueOnce({
      event: {
        ...existing,
        _id: 'evt-2',
        eventCode: 'EVT-202',
        name: 'New Conf',
      },
    });
    mockAddSeats.mockResolvedValueOnce({
      event: { ...existing, seatsAvailable: 75 },
    });

    const user = userEvent.setup();
    render(<AdminEventsPage />);

    expect(await screen.findByText('Existing Concert')).toBeInTheDocument();

    // Add 50 seats to existing event
    const seatsInput = screen.getByLabelText(/add seats for evt-101/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '50');
    await user.click(screen.getByRole('button', { name: /^\+ seats$/i }));

    expect(mockAddSeats).toHaveBeenCalledWith('evt-1', 50);
    expect(await screen.findByText('75')).toBeInTheDocument();

    // Create new event
    await user.type(screen.getByLabelText(/event code/i), 'EVT-202');
    await user.type(screen.getByLabelText(/event name/i), 'New Conf');
    await user.type(screen.getByLabelText(/^venue/i), 'Tech Hub');
    await user.selectOptions(screen.getByLabelText(/category/i), 'conference');
    await user.type(screen.getByLabelText(/date & time/i), '2027-06-15T10:00');
    await user.clear(screen.getByLabelText(/ticket price/i));
    await user.type(screen.getByLabelText(/ticket price/i), '120');
    await user.clear(screen.getByLabelText(/initial seats/i));
    await user.type(screen.getByLabelText(/initial seats/i), '100');

    await user.click(screen.getByRole('button', { name: /create event/i }));
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('New Conf')).toBeInTheDocument();
  });
});
