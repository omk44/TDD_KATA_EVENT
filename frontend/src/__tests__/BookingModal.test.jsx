import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookingModal from '../components/BookingModal';

const sampleEvent = {
  _id: 'evt-99',
  eventCode: 'EVT-99',
  name: 'Jazz Fusion Evening',
  venue: 'Blue Note',
  ticketPrice: 50,
  seatsAvailable: 5,
};

describe('BookingModal', () => {
  it('updates total price based on ticket count and submits confirmation', async () => {
    const onConfirm = vi.fn().mockResolvedValueOnce();
    const user = userEvent.setup();

    render(<BookingModal event={sampleEvent} onConfirm={onConfirm} onClose={vi.fn()} />);

    const input = screen.getByLabelText(/number of tickets/i);
    expect(input).toHaveAttribute('max', '5');

    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByText('$150.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));
    expect(onConfirm).toHaveBeenCalledWith('evt-99', 3);
  });

  it('invokes onClose when Cancel button is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<BookingModal event={sampleEvent} onConfirm={vi.fn()} onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onClose).toHaveBeenCalled();
  });
});
