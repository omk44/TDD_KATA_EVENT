import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import RegisterPage from '../pages/RegisterPage';

const mockRegister = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ register: mockRegister }),
}));

describe('RegisterPage', () => {
  it('renders accessible sign-up inputs and submits user details', async () => {
    mockRegister.mockResolvedValueOnce({ name: 'Sam Lee', role: 'user' });
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    const nameInput = screen.getByLabelText(/full name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/^password/i);

    expect(nameInput).toHaveAttribute('autocomplete', 'name');
    expect(emailInput).toHaveAttribute('autocomplete', 'username');
    expect(passwordInput).toHaveAttribute('autocomplete', 'new-password');

    await user.type(nameInput, 'Sam Lee');
    await user.type(emailInput, 'sam@example.com');
    await user.type(passwordInput, 'StrongPass1');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(mockRegister).toHaveBeenCalledWith({
      name: 'Sam Lee',
      email: 'sam@example.com',
      password: 'StrongPass1',
      adminCode: '',
    });
  });

  it('shows server error message when registration fails', async () => {
    mockRegister.mockRejectedValueOnce(new Error('Email is already registered'));
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/full name/i), 'Sam Lee');
    await user.type(screen.getByLabelText(/email/i), 'sam@example.com');
    await user.type(screen.getByLabelText(/^password/i), 'StrongPass1');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email is already registered');
  });
});
