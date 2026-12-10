import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDestination } from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { recordRecentlyViewedDestination } from '@/features/explore/recentlyViewed';
import { RecentlyViewedDestinationsSection } from './RecentlyViewedDestinationsSection';

vi.mock('@/features/explore/destinationApi', () => ({ fetchDestination: vi.fn() }));

const destination: Destination = {
  id: 'kyoto-id', name: 'Kyoto', slug: 'kyoto', country: 'Japan', location: 'Kansai',
  description: 'Historic temples and gardens.', category: 'cultural', type: 'heritage', budget: 'premium',
  startingPrice: 1000, currency: 'USD', rating: 4.9, reviewCount: 200, popularity: 95,
  imageUrl: 'https://example.com/kyoto.jpg', gallery: [], highlights: [], bestTimeToVisit: 'Spring',
  idealDuration: '5 days', featured: true,
};

describe('RecentlyViewedDestinationsSection', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(fetchDestination).mockReset().mockResolvedValue(destination);
  });

  it('loads and links recently viewed destinations', async () => {
    recordRecentlyViewedDestination('kyoto');
    render(<MemoryRouter><RecentlyViewedDestinationsSection /></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Recently viewed' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Kyoto Japan/ })).toHaveAttribute('href', '/explore/kyoto');
    expect(fetchDestination).toHaveBeenCalledWith('kyoto', expect.any(AbortSignal));
  });

  it('renders nothing before the visitor has viewed a destination', () => {
    const { container } = render(<MemoryRouter><RecentlyViewedDestinationsSection /></MemoryRouter>);
    expect(container).toBeEmptyDOMElement();
    expect(fetchDestination).not.toHaveBeenCalled();
  });
});
