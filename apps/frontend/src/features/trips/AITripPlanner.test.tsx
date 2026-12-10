import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/store/authStore';
import { AITripPlanner } from './AITripPlanner';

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

const tripInput = {
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-11',
  interests: ['temples', 'local food'],
  pace: 'balanced' as const,
  budget: 'moderate' as const,
  travelers: 2,
};

const itinerary = {
  summary: 'A balanced two-day visit focused on temples and local food.',
  days: [
    {
      date: '2099-04-10',
      title: 'Historic Kyoto',
      activities: ['Visit a historic temple', 'Explore a nearby food market'],
    },
    {
      date: '2099-04-11',
      title: 'Riverside Kyoto',
      activities: ['Walk through a riverside district', 'Try a local noodle specialty'],
    },
  ],
};

const savedTrip = {
  id: 'trip-1',
  ...tripInput,
  ...itinerary,
  createdAt: '2099-03-01T00:00:00.000Z',
};

function envelope(data: unknown) {
  return { data: { data } };
}

function fillPlannerForm() {
  fireEvent.change(screen.getByLabelText('Where do you want to go?'), {
    target: { value: tripInput.destination },
  });
  fireEvent.change(screen.getByLabelText('Start date'), {
    target: { value: tripInput.startDate },
  });
  fireEvent.change(screen.getByLabelText('End date'), {
    target: { value: tripInput.endDate },
  });
  fireEvent.change(screen.getByLabelText('What are you into?'), {
    target: { value: 'temples, local food' },
  });
  fireEvent.change(screen.getByLabelText('Travelers'), { target: { value: '2' } });
}

describe('AITripPlanner', () => {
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

  it('generates, reviews, and saves an itinerary to the account', async () => {
    apiGet.mockResolvedValueOnce(envelope({ trips: [] }));
    apiPost
      .mockResolvedValueOnce(envelope({ itinerary }))
      .mockResolvedValueOnce(envelope({ trip: savedTrip }));

    render(<AITripPlanner />);
    fillPlannerForm();
    fireEvent.click(screen.getByRole('button', { name: /Generate itinerary/i }));

    expect(await screen.findByText('Your Kyoto, Japan itinerary')).toBeInTheDocument();
    expect(screen.getByText('Historic Kyoto')).toBeInTheDocument();
    expect(apiPost).toHaveBeenNthCalledWith(1, '/trips/plan', tripInput, { timeout: 45000 });

    fireEvent.click(screen.getByRole('button', { name: /Save to My Trips/i }));
    await waitFor(() => {
      expect(apiPost).toHaveBeenNthCalledWith(2, '/trips', {
        ...tripInput,
        ...itinerary,
      });
    });
    expect(await screen.findByRole('button', { name: /Saved to My Trips/i })).toBeInTheDocument();
    expect(screen.getByText('My saved itineraries')).toBeInTheDocument();
    expect(screen.getByText('View day-by-day plan')).toBeInTheDocument();
  });

  it('shows provider setup errors without hiding the form', async () => {
    apiGet.mockResolvedValueOnce(envelope({ trips: [] }));
    apiPost.mockRejectedValueOnce(new Error('AI Trip Planner is not configured.'));

    render(<AITripPlanner />);
    fillPlannerForm();
    fireEvent.click(screen.getByRole('button', { name: /Generate itinerary/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'AI Trip Planner is not configured.'
    );
    expect(screen.getByLabelText('Where do you want to go?')).toBeInTheDocument();
  });

  it('loads previously saved itineraries from the account', async () => {
    apiGet.mockResolvedValueOnce(envelope({ trips: [savedTrip] }));

    render(<AITripPlanner />);

    expect(await screen.findByText('Kyoto, Japan')).toBeInTheDocument();
    expect(screen.getByText('A balanced two-day visit focused on temples and local food.')).toBeInTheDocument();
    fireEvent.click(screen.getByText('View day-by-day plan'));
    expect(screen.getByText('Day 1: Historic Kyoto')).toBeInTheDocument();
  });

  it('does not make planner requests for read-only demo sessions', () => {
    useAuthStore.setState({
      user: {
        ...useAuthStore.getState().user!,
        isDemo: true,
      },
    });

    render(<AITripPlanner />);

    expect(screen.getByText(/Demo sessions are read-only/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Generate itinerary/i })).not.toBeInTheDocument();
    expect(apiGet).not.toHaveBeenCalled();
    expect(apiPost).not.toHaveBeenCalled();
  });
});
