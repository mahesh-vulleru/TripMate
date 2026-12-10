import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardOverviewPage } from './DashboardOverviewPage';
import { useAuthStore } from '@/store/authStore';

const { apiGet, apiPost } = vi.hoisted(() => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
}));

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return {
    ...actual,
    apiClient: {
      get: apiGet,
      post: apiPost,
    },
  };
});

const emptyOverview = {
  trips: [],
  stats: { totalTrips: 0, upcomingTrips: 0, completedTrips: 0, destinations: 0 },
  nextDeparture: null,
  readOnly: false,
};

const savedTrip = {
  id: 'trip-1',
  title: 'Kyoto getaway',
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-15',
  status: 'upcoming' as const,
};

function response(data: unknown) {
  return { data: { data } };
}

describe('DashboardOverviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Taylor Traveler',
        email: 'taylor@example.com',
        role: 'user',
        avatarUrl: null,
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
  });

  it('shows the traveler greeting and a useful empty state', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));

    render(<DashboardOverviewPage />);

    expect(await screen.findByText('Welcome back, Taylor')).toBeInTheDocument();
    expect(screen.getByText('Your next adventure starts here')).toBeInTheDocument();
    expect(screen.getByText('No past journeys yet')).toBeInTheDocument();
    expect(document.getElementById('dashboard-overview')).toBeInTheDocument();
    expect(document.getElementById('upcoming-trips')).toBeInTheDocument();
    expect(document.getElementById('past-journeys')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Trip statistics' })).getAllByText('0')).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'Upcoming trips: 0. View trip list' })).toHaveAttribute(
      'href',
      '#upcoming-trips-heading'
    );
    expect(screen.getByRole('link', { name: 'Completed trips: 0. View past journeys' })).toHaveAttribute(
      'href',
      '#past-journeys'
    );
    expect(apiGet).toHaveBeenCalledWith('/trips/overview');
  });

  it('opens the AI trip planner on demand', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    render(<DashboardOverviewPage />);
    await screen.findByText('Welcome back, Taylor');
    fireEvent.click(screen.getByRole('button', { name: 'Open AI trip planner' }));
    expect(screen.getByText('AI Trip Planner')).toBeInTheDocument();
  });

  it('focuses the trip name field when opening the form', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');

    fireEvent.click(screen.getByRole('button', { name: 'Plan a trip' }));

    expect(screen.getByLabelText('Trip name')).toHaveFocus();
  });

  it('suggests a next trip when the traveler has past trips but no upcoming trips', async () => {
    apiGet.mockResolvedValueOnce(
      response({
        ...emptyOverview,
        trips: [{ ...savedTrip, status: 'completed' }],
        stats: { totalTrips: 1, upcomingTrips: 0, completedTrips: 1, destinations: 1 },
        nextDeparture: null,
      })
    );

    render(<DashboardOverviewPage />);

    expect(await screen.findByRole('button', { name: 'Plan your next trip' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Plan your first trip' })).not.toBeInTheDocument();
  });

  it('announces whether the trip form is expanded from both plan buttons', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');

    const planButtons = [
      screen.getByRole('button', { name: 'Plan a trip' }),
      screen.getByRole('button', { name: 'Plan your first trip' }),
    ];
    expect(planButtons[0]).toHaveAttribute('aria-expanded', 'false');
    expect(planButtons[1]).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(planButtons[1]);

    expect(planButtons[0]).toHaveAttribute('aria-expanded', 'true');
    expect(planButtons[1]).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows upcoming trips in departure-date order', async () => {
    apiGet.mockResolvedValueOnce(
      response({
        ...emptyOverview,
        trips: [
          { ...savedTrip, id: 'later-trip', title: 'Later trip', startDate: '2099-06-10' },
          { ...savedTrip, id: 'sooner-trip', title: 'Sooner trip', startDate: '2099-05-10' },
        ],
        stats: { totalTrips: 2, upcomingTrips: 2, completedTrips: 0, destinations: 1 },
        nextDeparture: '2099-05-10',
      })
    );

    render(<DashboardOverviewPage />);
    await screen.findByText('Sooner trip');

    expect(
      within(screen.getByRole('region', { name: 'Upcoming trips' }))
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent)
    ).toEqual(['Sooner trip', 'Later trip']);
  });

  it('shows the most recently completed trips first', async () => {
    apiGet.mockResolvedValueOnce(
      response({
        ...emptyOverview,
        trips: [
          {
            ...savedTrip,
            id: 'recent-trip',
            title: 'Recent journey',
            startDate: '2099-05-10',
            endDate: '2099-05-15',
            status: 'completed',
          },
          {
            ...savedTrip,
            id: 'older-trip',
            title: 'Older journey',
            startDate: '2099-02-10',
            endDate: '2099-02-15',
            status: 'completed',
          },
        ],
        stats: { totalTrips: 2, upcomingTrips: 0, completedTrips: 2, destinations: 2 },
        nextDeparture: null,
      })
    );

    render(<DashboardOverviewPage />);
    await screen.findByText('Recent journey');

    expect(
      within(screen.getByRole('region', { name: 'Past journeys' }))
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent)
    ).toEqual(['Recent journey', 'Older journey']);
  });

  it('uses the singular day label for a one-day trip', async () => {
    apiGet.mockResolvedValueOnce(
      response({
        ...emptyOverview,
        trips: [{ ...savedTrip, startDate: '2099-04-10', endDate: '2099-04-10' }],
        stats: { totalTrips: 1, upcomingTrips: 1, completedTrips: 0, destinations: 1 },
        nextDeparture: '2099-04-10',
      })
    );

    render(<DashboardOverviewPage />);

    expect(await screen.findByText('1 day')).toBeInTheDocument();
  });

  it('clears an unsaved trip draft when the form is closed', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');

    fireEvent.click(screen.getByRole('button', { name: 'Plan a trip' }));
    fireEvent.change(screen.getByLabelText('Trip name'), { target: { value: 'Draft trip' } });
    fireEvent.click(screen.getByRole('button', { name: 'Close trip form' }));
    fireEvent.click(screen.getByRole('button', { name: 'Plan a trip' }));

    expect(screen.getByLabelText('Trip name')).toHaveValue('');
  });

  it('disables closing the form while a trip is saving', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    apiPost.mockReturnValueOnce(new Promise(() => {}));
    const { unmount } = render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');

    fireEvent.click(screen.getByRole('button', { name: 'Plan a trip' }));
    fireEvent.change(screen.getByLabelText('Trip name'), { target: { value: 'Summer trip' } });
    fireEvent.change(screen.getByLabelText('Destination'), { target: { value: 'Kyoto, Japan' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2099-04-10' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2099-04-15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save trip' }));

    await screen.findByText('Saving trip...');
    expect(screen.getByRole('button', { name: 'Close trip form' })).toBeDisabled();
    unmount();
  });

  it('clears the end date when it becomes earlier than the new start date', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');

    fireEvent.click(screen.getByRole('button', { name: 'Plan a trip' }));
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2099-04-10' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2099-04-15' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2099-04-20' } });

    expect(screen.getByLabelText('End date')).toHaveValue('');
  });

  it('marks the trip form busy while saving', async () => {
    apiGet.mockResolvedValueOnce(response(emptyOverview));
    apiPost.mockReturnValueOnce(new Promise(() => {}));
    const { unmount } = render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');

    fireEvent.click(screen.getByRole('button', { name: 'Plan a trip' }));
    fireEvent.change(screen.getByLabelText('Trip name'), { target: { value: 'Summer trip' } });
    fireEvent.change(screen.getByLabelText('Destination'), { target: { value: 'Kyoto, Japan' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2099-04-10' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2099-04-15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save trip' }));

    await screen.findByText('Saving trip...');
    expect(screen.getByLabelText('Trip name').closest('form')).toHaveAttribute('aria-busy', 'true');
    unmount();
  });

  it('creates a trip and refreshes the overview with the saved record', async () => {
    apiGet
      .mockResolvedValueOnce(response(emptyOverview))
      .mockResolvedValueOnce(
        response({
          ...emptyOverview,
          trips: [savedTrip],
          stats: { totalTrips: 1, upcomingTrips: 1, completedTrips: 0, destinations: 1 },
          nextDeparture: savedTrip.startDate,
        })
      );
    apiPost.mockResolvedValueOnce(response({ trip: savedTrip }));

    render(<DashboardOverviewPage />);
    await screen.findByText('Your next adventure starts here');
    fireEvent.click(screen.getByRole('button', { name: /Plan a trip/i }));

    fireEvent.change(screen.getByLabelText('Trip name'), {
      target: { value: `  ${savedTrip.title}  ` },
    });
    fireEvent.change(screen.getByLabelText('Destination'), {
      target: { value: `  ${savedTrip.destination}  ` },
    });
    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: savedTrip.startDate },
    });
    fireEvent.change(screen.getByLabelText('End date'), {
      target: { value: savedTrip.endDate },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save trip/i }));

    await waitFor(() => {
      expect(apiPost).toHaveBeenCalledWith('/trips', {
        title: savedTrip.title,
        destination: savedTrip.destination,
        startDate: savedTrip.startDate,
        endDate: savedTrip.endDate,
      });
    });
    expect(await screen.findByText('Kyoto getaway')).toBeInTheDocument();
    expect(screen.getByText('Kyoto getaway')).toHaveAttribute('title', savedTrip.title);
    expect(screen.getByText('Kyoto, Japan')).toHaveAttribute('title', 'Kyoto, Japan');
    expect(screen.getByText('6 days')).toBeInTheDocument();
    expect(screen.getByText('Kyoto getaway was added to your trips.')).toBeInTheDocument();
  });

  it('shows a retryable load error and keeps demo trips read-only', async () => {
    apiGet.mockRejectedValueOnce(new Error('Connection unavailable')).mockResolvedValueOnce(
      response({
        ...emptyOverview,
        trips: [savedTrip],
        stats: { totalTrips: 1, upcomingTrips: 1, completedTrips: 0, destinations: 1 },
        nextDeparture: savedTrip.startDate,
      })
    );

    const { unmount } = render(<DashboardOverviewPage />);

    expect(await screen.findByText('Connection unavailable')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Try again/i }));
    expect(await screen.findByText('Kyoto getaway')).toBeInTheDocument();
    unmount();

    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        isDemo: true,
      },
    });
    apiGet.mockResolvedValueOnce(
      response({
        ...emptyOverview,
        trips: [{ ...savedTrip, status: 'upcoming' }],
        stats: { totalTrips: 1, upcomingTrips: 1, completedTrips: 0, destinations: 1 },
        nextDeparture: savedTrip.startDate,
        readOnly: true,
      })
    );

    render(<DashboardOverviewPage />);

    expect(await screen.findByText('Read-only demo')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Plan a trip/i })).not.toBeInTheDocument();
    expect(apiPost).not.toHaveBeenCalled();
  });
});