import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { UpcomingTripsSection } from './UpcomingTripsSection';

const makeTrip = (id: string, title: string) => ({
  id,
  title,
  destination: 'Kyoto, Japan',
  startDate: '2099-11-12',
  endDate: '2099-11-19',
  status: 'upcoming' as const,
});

function apiResponse<T>(data: T) {
  return { data: { success: true, message: 'ok', data } };
}

beforeEach(() => {
  useAuthStore.setState({ user: null });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('UpcomingTripsSection', () => {
  it('shows a loading state while the trips request is pending', () => {
    vi.spyOn(apiClient, 'get').mockReturnValue(new Promise(() => {}));

    render(<UpcomingTripsSection />);

    expect(screen.getByText('Loading upcoming trips...')).toBeInTheDocument();
  });

  it('loads persisted trips and limits the dashboard preview to three', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValue(
      apiResponse({
        trips: [
          makeTrip('1', 'Kyoto Escape'),
          makeTrip('2', 'Lisbon Weekend'),
          makeTrip('3', 'Iceland Adventure'),
          makeTrip('4', 'Alpine Break'),
        ],
        readOnly: false,
      }) as never
    );

    render(<UpcomingTripsSection />);

    expect(await screen.findByText('Kyoto Escape')).toBeInTheDocument();
    expect(screen.getByText('Lisbon Weekend')).toBeInTheDocument();
    expect(screen.getByText('Iceland Adventure')).toBeInTheDocument();
    expect(screen.queryByText('Alpine Break')).not.toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith('/trips/upcoming');
  });

  it('offers retry after a load error', async () => {
    vi.spyOn(apiClient, 'get')
      .mockRejectedValueOnce(new Error('API unavailable'))
      .mockResolvedValueOnce(apiResponse({ trips: [makeTrip('1', 'Kyoto Escape')], readOnly: false }) as never);

    render(<UpcomingTripsSection />);

    expect(await screen.findByRole('alert')).toHaveTextContent('API unavailable');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Kyoto Escape')).toBeInTheDocument();
    await waitFor(() => expect(apiClient.get).toHaveBeenCalledTimes(2));
  });

  it('shows an empty state and saves a new trip through the API', async () => {
    const trip = makeTrip('new-trip', 'Summer in Kyoto');
    vi.spyOn(apiClient, 'get').mockResolvedValue(apiResponse({ trips: [], readOnly: false }) as never);
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue(apiResponse({ trip }) as never);

    render(<UpcomingTripsSection />);

    fireEvent.click(await screen.findByRole('button', { name: 'Plan a trip' }));
    fireEvent.change(screen.getByLabelText('Trip name'), { target: { value: trip.title } });
    fireEvent.change(screen.getByLabelText('Destination'), { target: { value: trip.destination } });
    fireEvent.change(screen.getByLabelText('Departure date'), { target: { value: trip.startDate } });
    fireEvent.change(screen.getByLabelText('Return date'), { target: { value: trip.endDate } });
    fireEvent.click(screen.getByRole('button', { name: 'Save trip' }));

    expect(await screen.findByText(trip.title)).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith('/trips', {
      title: trip.title,
      destination: trip.destination,
      startDate: trip.startDate,
      endDate: trip.endDate,
    });
    expect(screen.getByRole('status')).toHaveTextContent('was added to your upcoming trips');
  });

  it('keeps demo trip data read-only', async () => {
    useAuthStore.setState({
      user: {
        id: 'demo-user',
        name: 'Demo Traveler',
        email: 'demo@example.com',
        role: 'user',
        avatarUrl: null,
        isActive: true,
        isDemo: true,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    vi.spyOn(apiClient, 'get').mockResolvedValue(
      apiResponse({ trips: [makeTrip('1', 'Kyoto Escape')], readOnly: true }) as never
    );

    render(<UpcomingTripsSection />);

    expect(await screen.findByText('Kyoto Escape')).toBeInTheDocument();
    expect(screen.getByText(/isolated demo trips/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add a trip' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Plan a trip' })).not.toBeInTheDocument();
  });
});
