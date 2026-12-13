import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EventCard from '../components/EventCard';

const baseEvent = {
  _id: 'evt-1',
  eventCode: 'EVT-101',
  name: 'Neon Symphony',
  venue: 'Royal Hall',
  category: 'concert',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  ticketPrice: 75,
  seatsAvailable: 40,
};

describe('EventCard', () => {
  it('renders event metadata and enables Book button for upcoming available events', async () => {
    const onBook = vi.fn();
    const user = userEvent.setup();

    render(<EventCard event={baseEvent} onBook={onBook} />);

    expect(screen.getByText('EVT-101')).toBeInTheDocument();
    expect(screen.getByText('Neon Symphony')).toBeInTheDocument();
    expect(screen.getByText(/Royal Hall/)).toBeInTheDocument();
    expect(screen.getByText(/40 seats left/i)).toBeInTheDocument();

    const bookBtn = screen.getByRole('button', { name: /book tickets/i });
    expect(bookBtn).toBeEnabled();
    await user.click(bookBtn);
    expect(onBook).toHaveBeenCalledWith(baseEvent);
  });

  it('disables booking button when event is sold out', () => {
    render(<EventCard event={{ ...baseEvent, seatsAvailable: 0 }} onBook={vi.fn()} />);

    const btn = screen.getByRole('button', { name: /sold out/i });
    expect(btn).toBeDisabled();
  });

  it('disables booking button when event has already started', () => {
    render(
      <EventCard
        event={{ ...baseEvent, dateTime: new Date(Date.now() - 3600000).toISOString() }}
        onBook={vi.fn()}
      />
    );

    const btn = screen.getByRole('button', { name: /event started/i });
    expect(btn).toBeDisabled();
  });
});
