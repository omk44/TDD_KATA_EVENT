import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MyBookingsPage from '../pages/MyBookingsPage';

const mockMyBookings = vi.fn();
const mockCancel = vi.fn();

vi.mock('../api/client', () => ({
  bookingsApi: {
    myBookings: () => mockMyBookings(),
    cancel: (id) => mockCancel(id),
  },
}));

describe('MyBookingsPage', () => {
  it('lists bookings and shows Cancel button only for confirmed upcoming bookings', async () => {
    const future = new Date(Date.now() + 86400000).toISOString();
    const past = new Date(Date.now() - 86400000).toISOString();

    mockMyBookings.mockResolvedValueOnce({
      bookings: [
        {
          _id: 'bk-1',
          tickets: 2,
          totalPrice: 150,
          bookedAt: new Date().toISOString(),
          status: 'confirmed',
          event: { name: 'Future Concert', venue: 'Arena', dateTime: future },
        },
        {
          _id: 'bk-2',
          tickets: 1,
          totalPrice: 60,
          bookedAt: new Date().toISOString(),
          status: 'cancelled',
          event: { name: 'Cancelled Play', venue: 'Theatre', dateTime: future },
        },
        {
          _id: 'bk-3',
          tickets: 3,
          totalPrice: 90,
          bookedAt: new Date().toISOString(),
          status: 'confirmed',
          event: { name: 'Past Match', venue: 'Stadium', dateTime: past },
        },
      ],
    });

    mockCancel.mockResolvedValueOnce({
      booking: {
        _id: 'bk-1',
        tickets: 2,
        totalPrice: 150,
        bookedAt: new Date().toISOString(),
        status: 'cancelled',
        event: { name: 'Future Concert', venue: 'Arena', dateTime: future },
      },
    });

    const user = userEvent.setup();
    render(<MyBookingsPage />);

    expect(await screen.findByText('Future Concert')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Play')).toBeInTheDocument();
    expect(screen.getByText('Past Match')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    expect(mockCancel).toHaveBeenCalledWith('bk-1');
  });
});
