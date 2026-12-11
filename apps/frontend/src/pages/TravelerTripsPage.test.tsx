import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { TravelerTripsPage } from './TravelerTripsPage';

const { apiGet } = vi.hoisted(() => ({ apiGet: vi.fn() }));
vi.mock('@/lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api')>()),
  apiClient: { get: apiGet },
}));

const overview = {
  trips: [
    { id: 'future-1', title: 'Kyoto getaway', destination: 'Kyoto, Japan', startDate: '2099-04-10', endDate: '2099-04-15', status: 'upcoming' as const },
    { id: 'future-2', title: 'Singapore city break', destination: 'Singapore', startDate: '2099-06-01', endDate: '2099-06-04', status: 'upcoming' as const },
    { id: 'past-1', title: 'Rome weekend', destination: 'Rome, Italy', startDate: '2020-05-01', endDate: '2020-05-03', status: 'completed' as const },
  ],
  readOnly: false,
};

function renderPage(status: 'upcoming' | 'completed') {
  const path = status === 'upcoming' ? '/dashboard/trips/upcoming' : '/dashboard/trips/past';
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes><Route path="/dashboard/trips/upcoming" element={<TravelerTripsPage status="upcoming" />} /><Route path="/dashboard/trips/past" element={<TravelerTripsPage status="completed" />} /></Routes>
    </MemoryRouter>,
  );
}

describe('TravelerTripsPage', () => {
  beforeEach(() => {
    vi.mocked(apiClient.get).mockReset().mockResolvedValue({ data: { data: overview } });
  });

  it('loads and filters upcoming trips from the persisted overview API', async () => {
    renderPage('upcoming');
    expect(await screen.findByRole('heading', { name: 'Upcoming trips' })).toBeInTheDocument();
    expect(screen.getByText('Kyoto getaway')).toBeInTheDocument();
    expect(screen.queryByText('Rome weekend')).not.toBeInTheDocument();
    expect(screen.getByText('6 days')).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith('/trips/overview', { signal: expect.any(AbortSignal) });
  });

  it('shows completed journeys', async () => {
    renderPage('completed');
    expect(await screen.findByText('Rome weekend')).toBeInTheDocument();
    expect(screen.queryByText('Kyoto getaway')).not.toBeInTheDocument();
  });

  it('searches trips and sorts them by departure date', async () => {
    renderPage('upcoming');
    await screen.findByText('Kyoto getaway');
    const search = screen.getByRole('textbox', { name: 'Search upcoming trips by trip or destination' });
    fireEvent.change(search, { target: { value: 'Singapore' } });
    expect(screen.getByText('Singapore city break')).toBeInTheDocument();
    expect(screen.queryByText('Kyoto getaway')).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'Atlantis' } });
    expect(screen.getByText('No trips match your search')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    const sort = screen.getByRole('combobox', { name: 'Sort upcoming trips' });
    fireEvent.change(sort, { target: { value: 'date-desc' } });
    const tripTitles = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(tripTitles.slice(0, 2)).toEqual(['Singapore city break', 'Kyoto getaway']);
    expect(screen.getByText(/Showing 2 of 2 trips/)).toBeInTheDocument();
  });

  it('shows an empty state when there are no past trips', async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: { trips: [], readOnly: false } } });
    renderPage('completed');
    expect(await screen.findByText('No past journeys yet')).toBeInTheDocument();
  });

  it('offers retry when the trip API fails', async () => {
    vi.mocked(apiClient.get).mockRejectedValueOnce(new Error('Offline'));
    renderPage('upcoming');
    expect(await screen.findByRole('alert')).toHaveTextContent('Offline');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Kyoto getaway')).toBeInTheDocument();
  });
});
