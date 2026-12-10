import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('TripMate Frontend Core', () => {
  it('renders the public landing page and 8-dashboard Demo Center', () => {
    render(<App />);
    expect(screen.getByText(/Plan, Explore & Travel Smarter/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByText(/8-Dashboard Demo Center/i)).toBeInTheDocument();
    expect(screen.getByText(/Hotel Partner Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Content Manager Dashboard/i)).toBeInTheDocument();
  });
});
