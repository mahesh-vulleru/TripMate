import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackage, fetchPackages } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { PackagesPage } from './PackagesPage';

vi.mock('@/features/packages/packageApi', () => ({ fetchPackage: vi.fn(), fetchPackages: vi.fn() }));

const japanPackage: TravelPackage = {
  id: 'package-1', title: '10-Day Japan Cultural Trail', slug: 'japan-cultural-trail',
  destinationSlugs: ['tokyo', 'kyoto', 'osaka'], destinations: ['Tokyo', 'Kyoto', 'Osaka'],
  description: 'A cultural journey through Japan.', duration: '10 Days / 9 Nights', durationDays: 10,
  price: 3450, currency: 'USD', category: 'cultural', imageUrl: 'https://example.com/japan.jpg',
  highlights: ['Tea ceremony'], includedServices: ['Rail pass', 'Ryokan stays'], featured: true,
};
const result = { data: { items: [japanPackage], filters: { categories: ['cultural' as const] } }, pagination: { page: 1, limit: 24, total: 1, totalPages: 1, hasMore: false } };

function renderPage() {
  return render(<MemoryRouter initialEntries={['/packages']}><Routes><Route path="/packages" element={<PackagesPage />} /><Route path="/packages/:slug" element={<h1>Package details</h1>} /></Routes></MemoryRouter>);
}

beforeEach(() => {
  window.localStorage.clear();
  vi.mocked(fetchPackages).mockReset().mockResolvedValue(result);
  vi.mocked(fetchPackage).mockReset().mockResolvedValue(japanPackage);
});

describe('PackagesPage', () => {
  it('renders persisted package content and opens package details', async () => {
    renderPage();
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    expect(screen.getByText('1 package available')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(screen.getByText('Tokyo · Kyoto · Osaka')).toBeInTheDocument();
    expect(screen.getByText(/3,450/)).toBeInTheDocument();
    expect(screen.getByText('10 Days / 9 Nights')).toBeInTheDocument();
    expect(screen.getByText('Rail pass')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: `View ${japanPackage.title}` }));
    expect(await screen.findByRole('heading', { name: 'Package details' })).toBeInTheDocument();
  });

  it('passes category and search filters to the API', async () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Travel Categories' })).toBeInTheDocument();
    await screen.findByText(japanPackage.title);
    fireEvent.click(screen.getAllByRole('button', { name: 'Cultural' })[0]);
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    expect(fetchPackages).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'cultural' }), expect.any(AbortSignal));
    fireEvent.change(screen.getByPlaceholderText('Search packages or destinations'), { target: { value: 'Japan' } });
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    expect(fetchPackages).toHaveBeenLastCalledWith(expect.objectContaining({ search: 'Japan', category: 'cultural' }), expect.any(AbortSignal));
    fireEvent.click(screen.getByRole('button', { name: 'Clear package search' }));
    expect(screen.getByPlaceholderText('Search packages or destinations')).toHaveValue('');
    await waitFor(() => {
      expect(fetchPackages).toHaveBeenLastCalledWith(expect.objectContaining({ search: undefined, category: 'cultural' }), expect.any(AbortSignal));
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Minimum price' }), { target: { value: '1500' } });
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    expect(fetchPackages).toHaveBeenLastCalledWith(expect.objectContaining({ minPrice: 1500 }), expect.any(AbortSignal));
  });

  it('renders empty and retryable error states', async () => {
    vi.mocked(fetchPackages).mockRejectedValueOnce(new Error('API unavailable'));
    renderPage();
    expect(await screen.findByText('We could not load travel packages')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('API unavailable');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
  });

  it('saves a package and loads its persisted details in the saved list', async () => {
    renderPage();
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: `Save ${japanPackage.title} to saved packages` }));
    expect(window.localStorage.getItem('tripmate_saved_packages')).toBe('["japan-cultural-trail"]');
    fireEvent.click(screen.getByRole('button', { name: /Saved packages \(1\)/ }));
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    expect(fetchPackage).toHaveBeenCalledWith(japanPackage.slug, expect.any(AbortSignal));
    fireEvent.click(screen.getByRole('button', { name: `Remove ${japanPackage.title} from saved packages` }));
    expect(await screen.findByText('No saved packages yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Browse all packages' }));
    expect(await screen.findByText(japanPackage.title)).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Package list' })).getByRole(
        'button',
        { name: 'All packages' },
      ),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
