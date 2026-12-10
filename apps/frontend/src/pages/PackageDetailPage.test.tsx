import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackage } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { PackageDetailPage } from './PackageDetailPage';

vi.mock('@/features/packages/packageApi', () => ({ fetchPackage: vi.fn() }));

const travelPackage: TravelPackage = {
  id: 'package-1', title: 'Japan Cultural Trail', slug: 'japan-cultural-trail',
  destinationSlugs: ['kyoto'], destinations: ['Kyoto'], description: 'A cultural journey through Japan.',
  duration: '10 days', durationDays: 10, price: 3450, currency: 'USD', category: 'cultural',
  imageUrl: 'https://example.com/japan.jpg', highlights: ['Tea ceremony'],
  includedServices: ['Rail pass'], featured: true,
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/packages/japan-cultural-trail']}>
      <Routes><Route path="/packages/:slug" element={<PackageDetailPage />} /></Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(fetchPackage).mockReset().mockResolvedValue(travelPackage);
  Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
});

describe('PackageDetailPage sharing', () => {
  it('uses the native share sheet when available', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Share package' }));

    expect(share).toHaveBeenCalledWith(expect.objectContaining({
      title: travelPackage.title,
      text: 'Japan Cultural Trail — Kyoto',
      url: window.location.href,
    }));
    expect(await screen.findByRole('status')).toHaveTextContent('Package shared.');
  });

  it('copies the link when native sharing is unavailable', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Share package' }));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByRole('status')).toHaveTextContent('Package link copied.');
  });

  it('shows helpful feedback if sharing and copying fail', async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error('Blocked')) } });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Share package' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not copy the package link');
  });
});
