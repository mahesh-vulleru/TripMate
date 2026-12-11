import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackages } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { FeaturedPackagesSection } from './FeaturedPackagesSection';

vi.mock('@/features/packages/packageApi', () => ({ fetchPackages: vi.fn() }));

const travelPackage: TravelPackage = {
  id: 'pkg-1', title: 'Japan Cultural Trail', slug: 'japan-cultural-trail',
  destinationSlugs: ['kyoto'], destinations: ['Kyoto'], description: 'A guided trip through Japan.',
  duration: '7 Days / 6 Nights', durationDays: 7, price: 2200, currency: 'USD', category: 'cultural',
  imageUrl: 'https://example.com/japan.jpg', highlights: ['Tea ceremony'], includedServices: ['Rail pass'], featured: true,
};

beforeEach(() => vi.mocked(fetchPackages).mockReset().mockResolvedValue({
  data: { items: [travelPackage], filters: { categories: ['cultural'] } },
  pagination: { page: 1, limit: 3, total: 1, totalPages: 1, hasMore: false },
}));

describe('FeaturedPackagesSection', () => {
  it('loads real featured package content and links to details', async () => {
    render(<MemoryRouter><FeaturedPackagesSection /></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Featured travel packages' })).toBeInTheDocument();
    expect(screen.getByText(travelPackage.title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: `View ${travelPackage.title}` })).toHaveAttribute('href', '/packages/japan-cultural-trail');
    expect(fetchPackages).toHaveBeenCalledWith({ sort: 'featured', page: 1, limit: 3 }, expect.any(AbortSignal));
  });

  it('shows a retryable error from the packages API', async () => {
    vi.mocked(fetchPackages).mockRejectedValueOnce(new Error('API unavailable'));
    render(<MemoryRouter><FeaturedPackagesSection /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toHaveTextContent('API unavailable');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
