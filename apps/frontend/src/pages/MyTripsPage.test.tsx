import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/store/authStore';
import { MyTripsPage } from './MyTripsPage';

const { apiGet, apiPost, apiDelete } = vi.hoisted(() => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiDelete: vi.fn(),
}));

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return {
    ...actual,
    apiClient: {
      get: apiGet,
      post: apiPost,
      delete: apiDelete,
    },
  };
});

const upcomingTrip = {
  id: 'trip-upcoming',
  title: 'Spring in Kyoto',
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-15',
  status: 'upcoming' as const,
  createdAt: '2099-03-01T00:00:00.000Z',
};

const completedTrip = {
  id: 'trip-completed',
  title: 'Lisbon city break',
  destination: 'Lisbon, Portugal',
  startDate: '2020-05-10',
  endDate: '2020-05-14',
  status: 'completed' as const,
  createdAt: '2020-01-01T00:00:00.000Z',
};

function envelope(data: unknown) {
  return { data: { data } };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <MyTripsPage />
    </MemoryRouter>
  );
}

describe('MyTripsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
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

  it('loads persisted trips and filters by status and search text', async () => {
    apiGet.mockResolvedValueOnce(envelope({ trips: [upcomingTrip, completedTrip], readOnly: false }));

    renderPage();

    expect(await screen.findByText('Spring in Kyoto')).toBeInTheDocument();
    expect(
      screen.getByText(
        (_content, element) =>
          element?.tagName === 'P' && element.textContent?.includes('6 days') === true
      )
    ).toHaveTextContent('6 days');
    expect(screen.getByText('Lisbon city break')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Completed (1)' }));
    expect(screen.queryByText('Spring in Kyoto')).not.toBeInTheDocument();
    expect(screen.getByText('Lisbon city break')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search trips' }), {
      target: { value: 'Japan' },
    });
    expect(screen.getByText('No trips match your filters')).toBeInTheDocument();
  });

  it('creates a trip and adds the persisted response to the list', async () => {
    const newTrip = {
      ...upcomingTrip,
      id: 'trip-new',
      title: 'Coastal weekend',
      destination: 'Lisbon, Portugal',
    };
    apiGet.mockResolvedValueOnce(envelope({ trips: [], readOnly: false }));
    apiPost.mockResolvedValueOnce(envelope({ trip: newTrip }));

    renderPage();
    await screen.findByText('Your next trip starts here');
    expect(screen.getByRole('link', { name: 'Explore destinations' })).toHaveAttribute(
      'href',
      '/explore',
    );
    fireEvent.click(screen.getByRole('button', { name: /^Add a trip$/ }));
    fireEvent.change(screen.getByLabelText('Trip name'), {
      target: { value: 'Coastal weekend' },
    });
    fireEvent.change(screen.getByLabelText('Destination'), {
      target: { value: 'Lisbon, Portugal' },
    });
    fireEvent.change(screen.getByLabelText('Start date'), {
      target: { value: newTrip.startDate },
    });
    expect(screen.getByLabelText('End date')).toHaveAttribute(
      'min',
      newTrip.startDate,
    );
    expect(screen.getByLabelText('End date')).toHaveAttribute(
      'aria-describedby',
      'trip-end-date-hint',
    );
    expect(screen.getByText('Choose the same day or a later date.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('End date'), {
      target: { value: newTrip.endDate },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save trip' }));

    await waitFor(() => {
      expect(apiPost).toHaveBeenCalledWith('/trips', {
        title: 'Coastal weekend',
        destination: 'Lisbon, Portugal',
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
      });
    });
    expect(await screen.findByText('Coastal weekend')).toBeInTheDocument();
    expect(screen.getByText('Coastal weekend was added to My Trips.')).toBeInTheDocument();
  });

  it('requires confirmation before deleting a trip and updates the empty state', async () => {
    apiGet.mockResolvedValueOnce(envelope({ trips: [upcomingTrip], readOnly: false }));
    apiDelete.mockResolvedValueOnce(envelope({ id: upcomingTrip.id }));

    renderPage();
    await screen.findByText('Spring in Kyoto');
    fireEvent.click(screen.getByRole('button', { name: 'Delete trip' }));
    expect(screen.getByRole('group', { name: 'Confirm deleting Spring in Kyoto' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));

    await waitFor(() => {
      expect(apiDelete).toHaveBeenCalledWith('/trips/trip-upcoming');
    });
    expect(await screen.findByText('Your next trip starts here')).toBeInTheDocument();
    expect(screen.getByText('Spring in Kyoto was deleted.')).toBeInTheDocument();
  });

  it('shows retryable loading errors and keeps demo trips read-only', async () => {
    apiGet.mockRejectedValueOnce(new Error('Network unavailable')).mockResolvedValueOnce(
      envelope({ trips: [upcomingTrip], readOnly: false })
    );

    const firstRender = renderPage();
    expect(await screen.findByText('Network unavailable')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Spring in Kyoto')).toBeInTheDocument();
    firstRender.unmount();

    useAuthStore.setState({
      user: { ...useAuthStore.getState().user!, isDemo: true },
    });
    apiGet.mockResolvedValueOnce(
      envelope({ trips: [upcomingTrip], readOnly: true })
    );
    const { unmount } = renderPage();
    expect(await screen.findByText(/isolated demo trips/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Add a trip$/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete trip' })).not.toBeInTheDocument();
    unmount();
  });
});
