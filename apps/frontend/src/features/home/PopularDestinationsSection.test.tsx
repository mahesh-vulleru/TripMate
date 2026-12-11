import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDestinations } from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { PopularDestinationsSection } from './PopularDestinationsSection';

vi.mock('@/features/explore/destinationApi', () => ({ fetchDestinations: vi.fn() }));

const kyoto: Destination = {
  id: 'kyoto-id', name: 'Kyoto', slug: 'kyoto', country: 'Japan', location: 'Kansai Region',
  description: 'Temples, gardens, and lantern-lit lanes make this a graceful cultural escape.',
  category: 'cultural', type: 'heritage', budget: 'premium', startingPrice: 1180, currency: 'USD',
  rating: 4.9, reviewCount: 2840, popularity: 98,
  imageUrl: 'https://example.com/kyoto.jpg', gallery: [], highlights: ['Tea ceremony'],
  bestTimeToVisit: 'Spring', idealDuration: '5 days', featured: true,
};

const response = {
  data: { items: [kyoto], filters: { countries: ['Japan'] } },
  pagination: { page: 1, limit: 6, total: 1, totalPages: 1, hasMore: false },
};

function renderSection() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<PopularDestinationsSection />} />
        <Route path="/explore/:slug" element={<h1>Destination details</h1>} />
        <Route path="/explore" element={<h1>All destinations</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(fetchDestinations).mockReset().mockResolvedValue(response);
});

describe('PopularDestinationsSection', () => {
  it('loads popular persisted destinations and shows their details and badges', async () => {
    renderSection();

    expect(await screen.findByText('Kyoto')).toBeInTheDocument();
    expect(screen.getByText('Kansai Region, Japan')).toBeInTheDocument();
    expect(screen.getByText(kyoto.description)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Kyoto, Japan' })).toHaveAttribute('src', kyoto.imageUrl);
    expect(screen.getByText('Featured')).toBeInTheDocument();
    expect(screen.getByText('Trending')).toBeInTheDocument();
    expect(fetchDestinations).toHaveBeenCalledWith(
      { sort: 'popularity', page: 1, limit: 6 }, expect.any(AbortSignal)
    );
  });

  it('shows a loading state while the API request is pending', () => {
    vi.mocked(fetchDestinations).mockReturnValue(new Promise(() => {}));
    renderSection();
    expect(screen.getByRole('status', { name: 'Loading popular destinations' })).toBeInTheDocument();
  });

  it('shows an empty catalog state', async () => {
    vi.mocked(fetchDestinations).mockResolvedValue({ ...response, data: { ...response.data, items: [] } });
    renderSection();
    expect(await screen.findByText('New places are on the way')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Browse destinations' }));
    expect(await screen.findByRole('heading', { name: 'All destinations' })).toBeInTheDocument();
  });

  it('offers retry after an API error', async () => {
    vi.mocked(fetchDestinations).mockRejectedValueOnce(new Error('API unavailable'));
    renderSection();
    expect(await screen.findByText('Popular destinations are unavailable')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('API unavailable');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Kyoto')).toBeInTheDocument();
    await waitFor(() => expect(fetchDestinations).toHaveBeenCalledTimes(2));
  });

  it('opens the existing destination details flow', async () => {
    renderSection();
    fireEvent.click(await screen.findByRole('link', { name: 'Explore Kyoto' }));
    expect(await screen.findByRole('heading', { name: 'Destination details' })).toBeInTheDocument();
  });
});
