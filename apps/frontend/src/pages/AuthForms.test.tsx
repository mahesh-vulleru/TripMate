import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';

const auth = vi.hoisted(() => ({ register: vi.fn(), login: vi.fn(), clearError: vi.fn() }));
vi.mock('@/store/authStore', () => ({
  useAuthStore: Object.assign(() => ({ ...auth, isLoading: false, error: null }), {
    getState: () => ({ user: { role: 'user' } }),
  }),
}));

beforeEach(() => { auth.register.mockReset().mockResolvedValue(undefined); auth.login.mockReset().mockResolvedValue(undefined); auth.clearError.mockReset(); });

describe('authentication forms', () => {
  it('requires matching passwords and terms before registering with existing auth action', async () => {
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Alex Rivera' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByLabelText('Password', { selector: 'input' }), { target: { value: 'password123' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'different123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();
    expect(auth.register).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    await waitFor(() => expect(auth.register).toHaveBeenCalledWith({ name: 'Alex Rivera', email: 'alex@example.com', password: 'password123', role: 'user' }));
  });

  it('lets users reveal and hide the login password', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    const password = screen.getByLabelText('Password', { selector: 'input' });
    expect(password).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
  });
});
