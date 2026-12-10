import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackage } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { PackageDetailPage } from './PackageDetailPage';

vi.mock('@/features/packages/packageApi', () => ({ fetchPackage: vi.fn() }));

const japanPackage: TravelPackage = {
  id: 'package-1', title: 'Japan Cultural Trail', slug: 'japan-cultural-trail',
  destinationSlugs: ['tokyo', 'kyoto'], destinations: ['Tokyo', 'Kyoto'],
  description: 'A cultural journey through Japan.', duration: '10 Days / 9 Nights', durationDays: 10,
  price: 3450, currency: 'USD', category: 'cultural', imageUrl: 'https://example.com/japan.jpg',
  highlights: ['Tea ceremony'], includedServices: ['Rail pass'], featured: true,
};

beforeEach(() => vi.mocked(fetchPackage).mockReset().mockResolvedValue(japanPackage));

describe('PackageDetailPage traveler estimate', () => {
  it('recalculates the estimated total for the selected traveler count', async () => {
    render(
      <MemoryRouter initialEntries={['/packages/japan-cultural-trail']}>
        <Routes><Route path="/packages/:slug" element={<PackageDetailPage />} /></Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Estimated total for 1 traveler:/)).toBeInTheDocument();
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Travelers' }), { target: { value: '3' } });
    expect(screen.getByText(/Estimated total for 3 travelers:/)).toHaveTextContent('US$10,350');
  });
});
