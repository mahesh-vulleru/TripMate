import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDestinations, fetchWishlist, removeSavedDestination } from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { SavedDestinationsPage } from './SavedDestinationsPage';

vi.mock('@/features/explore/destinationApi', () => ({ fetchDestinations: vi.fn(), fetchWishlist: vi.fn(), removeSavedDestination: vi.fn() }));

const place: Destination = {
  id: 'dest-1', name: 'Kyoto', slug: 'kyoto', country: 'Japan', location: 'Kyoto', description: 'Temples, gardens, and historic streets.', category: 'cultural', type: 'city', budget: 'moderate', startingPrice: 120, currency: 'USD', rating: 4.8, reviewCount: 420, popularity: 90, imageUrl: 'https://example.com/kyoto.jpg', gallery: [], highlights: ['Fushimi Inari'], bestTimeToVisit: 'Spring', idealDuration: '4 days', featured: true,
};

beforeEach(() => {
  vi.mocked(fetchWishlist).mockReset().mockResolvedValue(['dest-1']);
  vi.mocked(fetchDestinations).mockReset().mockResolvedValue({ data: { items: [place], filters: { countries: ['Japan'] } }, pagination: { page: 1, limit: 24, total: 1, totalPages: 1, hasMore: false } });
  vi.mocked(removeSavedDestination).mockReset().mockResolvedValue([]);
});

describe('SavedDestinationsPage', () => {
  it('loads persisted saved destinations and allows removing one', async () => {
    render(<MemoryRouter><SavedDestinationsPage /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Kyoto' })).toBeInTheDocument();
    expect(screen.getByText('1 destination saved')).toBeInTheDocument();
    expect(fetchWishlist).toHaveBeenCalledWith(expect.any(AbortSignal));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(removeSavedDestination).toHaveBeenCalledWith('dest-1'));
    await waitFor(() => expect(screen.getByText('Your shortlist is empty')).toBeInTheDocument());
    expect(screen.getByRole('status')).toHaveTextContent(
      'Kyoto removed from your saved destinations.'
    );
  });

  it('shows a retry action when wishlist loading fails', async () => {
    vi.mocked(fetchWishlist).mockRejectedValueOnce(new Error('Wishlist service unavailable'));
    render(<MemoryRouter><SavedDestinationsPage /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toHaveTextContent('Wishlist service unavailable');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
