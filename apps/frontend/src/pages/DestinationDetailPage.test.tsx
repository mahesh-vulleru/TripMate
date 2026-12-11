import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDestination, fetchWishlist } from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { useAuthStore } from '@/store/authStore';
import { DestinationDetailPage } from './DestinationDetailPage';

vi.mock('@/features/explore/destinationApi', () => ({
  fetchDestination: vi.fn(), fetchWishlist: vi.fn(), saveDestination: vi.fn(), removeSavedDestination: vi.fn(),
}));

const destination: Destination = {
  id: 'kyoto-id', name: 'Kyoto', slug: 'kyoto', country: 'Japan', location: 'Kansai',
  description: 'Historic temples and gardens.', category: 'cultural', type: 'heritage', budget: 'premium',
  startingPrice: 1000, currency: 'USD', rating: 4.9, reviewCount: 200, popularity: 95,
  imageUrl: 'https://example.com/kyoto.jpg', gallery: [], highlights: ['Temple walk'],
  bestTimeToVisit: 'Spring', idealDuration: '5 days', featured: true,
};

describe('DestinationDetailPage recent history', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchDestination).mockReset().mockResolvedValue(destination);
    vi.mocked(fetchWishlist).mockReset().mockResolvedValue([]);
    useAuthStore.setState({ user: null, token: null, isInitialized: true });
  });

  it('records a destination after its details load', async () => {
    render(<MemoryRouter initialEntries={['/explore/kyoto']}><Routes><Route path="/explore/:slug" element={<DestinationDetailPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Kyoto' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('tripmate_recent_destinations') ?? '[]')).toEqual(['kyoto']);
    expect(screen.getByLabelText('4.9 out of 5 stars')).toBeInTheDocument();
  });

  it('formats the starting price using the destination currency', async () => {
    vi.mocked(fetchDestination).mockResolvedValue({
      ...destination,
      currency: 'EUR',
      startingPrice: 1250,
    });

    render(<MemoryRouter initialEntries={['/explore/kyoto']}><Routes><Route path="/explore/:slug" element={<DestinationDetailPage />} /></Routes></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Kyoto' })).toBeInTheDocument();
    const formattedPrice = new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(1250);
    expect(screen.getByText(formattedPrice)).toBeInTheDocument();
  });
});
