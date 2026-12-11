import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { TravelerCalendarPage } from './TravelerCalendarPage';

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return { ...actual, apiClient: { get: vi.fn() } };
});

const now = new Date();
const year = now.getFullYear();
const month = now.getMonth();
const monthName = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(now);
const nextMonthName = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(new Date(year, month + 1, 1));
const tripDate = `${year}-${String(month + 1).padStart(2, '0')}-12`;
const tripEnd = `${year}-${String(month + 1).padStart(2, '0')}-14`;

beforeEach(() => {
  vi.mocked(apiClient.get).mockReset().mockResolvedValue({ data: { data: { trips: [{ id: 'trip-1', title: 'Kyoto escape', destination: 'Kyoto, Japan', startDate: tripDate, endDate: tripEnd, status: 'upcoming' }], readOnly: false } } });
});

describe('TravelerCalendarPage', () => {
  it('loads persisted trips and shows details for a selected trip date', async () => {
    render(<MemoryRouter><TravelerCalendarPage /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: monthName })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: `${monthName} 12, 1 trip` }));
    expect(screen.getByRole('heading', { name: 'Kyoto escape' })).toBeInTheDocument();
    expect(screen.getByText('Kyoto, Japan')).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith('/trips/overview', { signal: expect.any(AbortSignal) });
  });

  it('marks today for assistive technology', async () => {
    render(<MemoryRouter><TravelerCalendarPage /></MemoryRouter>);
    await screen.findByRole('heading', { name: monthName });

    expect(screen.getByRole('button', { current: 'date' })).toHaveAccessibleName(
      new RegExp(`${monthName} ${now.getDate()}`)
    );
  });

  it('supports moving between months', async () => {
    render(<MemoryRouter><TravelerCalendarPage /></MemoryRouter>);
    await screen.findByRole('heading', { name: monthName });
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('heading', { name: nextMonthName })).toHaveAttribute(
      'aria-live',
      'polite',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByRole('heading', { name: monthName })).toBeInTheDocument();
  });

  it('returns to the current month and selects today', async () => {
    render(<MemoryRouter><TravelerCalendarPage /></MemoryRouter>);
    await screen.findByRole('heading', { name: monthName });
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));

    expect(screen.getByRole('heading', { name: monthName })).toBeInTheDocument();
    expect(screen.getByRole('button', { pressed: true })).toHaveAccessibleName(
      new RegExp(`${monthName} ${now.getDate()}`)
    );
  });
});
