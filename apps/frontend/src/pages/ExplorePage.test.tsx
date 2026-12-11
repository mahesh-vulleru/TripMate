import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchDestinations,
  fetchWishlist,
  removeSavedDestination,
  saveDestination,
} from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { useAuthStore } from '@/store/authStore';
import { ExplorePage } from './ExplorePage';

vi.mock('@/features/explore/destinationApi', () => ({
  fetchDestinations: vi.fn(),
  fetchWishlist: vi.fn(),
  removeSavedDestination: vi.fn(),
  saveDestination: vi.fn(),
}));

const destination: Destination = {
  id: 'destination-1',
  name: 'Kyoto',
  slug: 'kyoto',
  country: 'Japan',
  location: 'Kansai Region',
  description: 'A cultural escape with temples and gardens.',
  category: 'cultural',
  type: 'heritage',
  budget: 'premium',
  startingPrice: 1180,
  currency: 'USD',
  rating: 4.9,
  reviewCount: 2840,
  popularity: 98,
  imageUrl: 'https://example.com/kyoto.jpg',
  gallery: [],
  highlights: ['Tea ceremony'],
  bestTimeToVisit: 'Spring',
  idealDuration: '5 days',
  featured: true,
};

const listResponse = {
  data: {
    items: [destination],
    filters: { countries: ['Japan'] },
  },
  pagination: {
    page: 1,
    limit: 6,
    total: 1,
    totalPages: 1,
    hasMore: false,
  },
};

beforeEach(() => {
  vi.mocked(fetchDestinations).mockReset().mockResolvedValue(listResponse);
  vi.mocked(fetchWishlist).mockReset().mockResolvedValue([]);
  vi.mocked(saveDestination).mockReset().mockResolvedValue([destination.id]);
  vi.mocked(removeSavedDestination).mockReset().mockResolvedValue([]);
  useAuthStore.setState({ user: null, token: null, isInitialized: true });
});

describe('ExplorePage', () => {
  it('renders destination results from the API', async () => {
    render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Kyoto')).toBeInTheDocument();
    expect(screen.getByText(/Kansai Region, Japan/i)).toBeInTheDocument();
    expect(screen.getByText('$1,180')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('1 destination found');
  });

  it('updates server query parameters when filters change', async () => {
    render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    );

    await screen.findByText('Kyoto');
    fireEvent.change(screen.getByPlaceholderText(/Search name/i), {
      target: { value: 'Kyoto' },
    });
    fireEvent.change(screen.getByLabelText('Travel category'), {
      target: { value: 'cultural' },
    });

    await waitFor(() => {
      expect(fetchDestinations).toHaveBeenCalledWith(
        expect.objectContaining({
          search: 'Kyoto',
          category: 'cultural',
          page: 1,
        }),
        expect.any(AbortSignal)
      );
    });
  });

  it('clears the destination search query', async () => {
    render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    );

    await screen.findByText('Kyoto');
    const search = screen.getByPlaceholderText(/Search name/i);
    fireEvent.change(search, { target: { value: 'Kyoto' } });

    fireEvent.click(await screen.findByRole('button', { name: 'Clear destination search' }));

    expect(search).toHaveValue('');
    await waitFor(() => {
      expect(fetchDestinations).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: undefined, page: 1 }),
        expect.any(AbortSignal)
      );
    });
  });

  it('shows an actionable API error state', async () => {
    vi.mocked(fetchDestinations).mockRejectedValue(new Error('API unavailable'));

    render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    );

    expect(await screen.findByText('We could not load destinations')).toBeInTheDocument();
    expect(screen.getByText('API unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
  });

  it('loads another page of destinations', async () => {
    vi.mocked(fetchDestinations)
      .mockResolvedValueOnce({
        ...listResponse,
        pagination: { ...listResponse.pagination, total: 7, totalPages: 2, hasMore: true },
      })
      .mockResolvedValueOnce({
        ...listResponse,
        data: {
          ...listResponse.data,
          items: [{ ...destination, id: 'destination-2', name: 'Lisbon', slug: 'lisbon' }],
        },
        pagination: { ...listResponse.pagination, page: 2, total: 7, totalPages: 2 },
      });

    render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Load more destinations' }));

    expect(await screen.findByText('Lisbon')).toBeInTheDocument();
    expect(fetchDestinations).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 2 }),
      expect.any(AbortSignal)
    );
  });

  it('saves a destination for an authenticated traveler', async () => {
    useAuthStore.setState({
      user: {
        id: 'user-1',
        name: 'Test Traveler',
        email: 'traveler@example.com',
        role: 'user',
        avatarUrl: null,
        isActive: true,
        createdAt: '2026-12-10T00:00:00.000Z',
      },
      token: 'test-token',
    });

    render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Save Kyoto' }));

    await waitFor(() => {
      expect(saveDestination).toHaveBeenCalledWith(destination.id);
    });
    expect(screen.getByRole('button', { name: 'Remove Kyoto from saved destinations' })).toBeInTheDocument();
  });
});
