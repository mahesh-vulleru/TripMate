import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackages } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { AgentPackageFinder } from './AgentPackageFinder';

vi.mock('@/features/packages/packageApi', () => ({ fetchPackages: vi.fn() }));

const travelPackage: TravelPackage = {
  id: 'pkg-japan', title: 'Japan Cultural Trail', slug: 'japan-cultural-trail',
  destinationSlugs: ['kyoto'], destinations: ['Kyoto, Japan'], description: 'A small-group cultural journey through Kyoto.',
  duration: '7 Days / 6 Nights', durationDays: 7, price: 1800, currency: 'USD', category: 'cultural',
  imageUrl: 'https://example.com/kyoto.jpg', highlights: ['Temple visits'], includedServices: ['Rail pass'], featured: true,
};

beforeEach(() => vi.mocked(fetchPackages).mockReset().mockResolvedValue({
  data: { items: [travelPackage], filters: { categories: ['cultural'] } },
  pagination: { page: 1, limit: 6, total: 1, totalPages: 1, hasMore: false },
}));

describe('AgentPackageFinder', () => {
  it('loads live package results and links to their details', async () => {
    render(<MemoryRouter><AgentPackageFinder /></MemoryRouter>);
    expect(await screen.findByText(travelPackage.title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: `View ${travelPackage.title}` })).toHaveAttribute('href', '/packages/japan-cultural-trail');
    expect(fetchPackages).toHaveBeenCalledWith({ search: undefined, category: undefined, maxPrice: undefined, sort: 'featured', page: 1, limit: 6 }, expect.any(AbortSignal));
  });

  it('submits search, category, budget, and sort filters to the package API', async () => {
    render(<MemoryRouter><AgentPackageFinder /></MemoryRouter>);
    await screen.findByText(travelPackage.title);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search packages by destination or title' }), { target: { value: 'Japan' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter packages by category' }), { target: { value: 'cultural' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Maximum package price' }), { target: { value: '2000' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort package matches' }), { target: { value: 'price-low' } });
    fireEvent.click(screen.getByRole('button', { name: 'Find packages' }));
    await waitFor(() => expect(fetchPackages).toHaveBeenLastCalledWith({ search: 'Japan', category: 'cultural', maxPrice: 2000, sort: 'price-low', page: 1, limit: 6 }, expect.any(AbortSignal)));
  });

  it('shows an API error with a working retry action', async () => {
    vi.mocked(fetchPackages).mockReset().mockRejectedValueOnce(new Error('Catalog offline')).mockResolvedValueOnce({
      data: { items: [travelPackage], filters: { categories: ['cultural'] } },
      pagination: { page: 1, limit: 6, total: 1, totalPages: 1, hasMore: false },
    });
    render(<MemoryRouter><AgentPackageFinder /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toHaveTextContent('Catalog offline');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(travelPackage.title)).toBeInTheDocument();
  });
});
