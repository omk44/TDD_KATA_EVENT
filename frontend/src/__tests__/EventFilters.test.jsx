import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EventFilters from '../components/EventFilters';

describe('EventFilters', () => {
  it('submits search filters for name, venue, category, date range, and price range', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<EventFilters onSearch={onSearch} onReset={vi.fn()} />);

    expect(screen.getByRole('search')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/event name/i), 'Jazz');
    await user.type(screen.getByLabelText(/venue/i), 'Arena');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.type(screen.getByLabelText(/min price/i), '20');
    await user.type(screen.getByLabelText(/max price/i), '100');

    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(onSearch).toHaveBeenCalledWith({
      name: 'Jazz',
      venue: 'Arena',
      category: 'concert',
      startDate: '',
      endDate: '',
      minPrice: '20',
      maxPrice: '100',
    });
  });

  it('clears inputs and calls onReset when Reset button is clicked', async () => {
    const onReset = vi.fn();
    const user = userEvent.setup();

    render(<EventFilters onSearch={vi.fn()} onReset={onReset} />);

    const nameInput = screen.getByLabelText(/event name/i);
    await user.type(nameInput, 'Rock');
    await user.click(screen.getByRole('button', { name: /reset/i }));

    expect(nameInput).toHaveValue('');
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
