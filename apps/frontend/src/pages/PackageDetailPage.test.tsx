import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackage } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { PackageDetailPage } from './PackageDetailPage';

vi.mock('@/features/packages/packageApi', () => ({ fetchPackage: vi.fn() }));

const japanPackage: TravelPackage = {
  id: 'package-1',
  title: 'Japan Cultural Trail',
  slug: 'japan-cultural-trail',
  destinationSlugs: ['tokyo', 'kyoto'],
  destinations: ['Tokyo', 'Kyoto'],
  description: 'A cultural journey through Japan.',
  duration: '10 Days / 9 Nights',
  durationDays: 10,
  price: 3450,
  currency: 'USD',
  category: 'cultural',
  imageUrl: 'https://example.com/japan.jpg',
  highlights: ['Tea ceremony'],
  includedServices: ['Rail pass'],
  featured: true,
};

const travelPackage: TravelPackage = {
  ...japanPackage,
  destinationSlugs: ['kyoto'],
  destinations: ['Kyoto'],
  duration: '10 days',
};

const formatUSD = (amount: number) =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/packages/japan-cultural-trail']}>
      <Routes>
        <Route path="/packages/:slug" element={<PackageDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(fetchPackage).mockReset().mockResolvedValue(japanPackage);
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: undefined,
  });
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});

describe('PackageDetailPage', () => {
  it('shows the per-day estimate using persisted price and duration', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { name: japanPackage.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.textContent === `About ${formatUSD(345)} per day`,
      ),
    ).toBeInTheDocument();
  });

  it('recalculates the estimated total for the selected traveler count', async () => {
    renderPage();

    const travelerInput = await screen.findByRole('spinbutton', {
      name: 'Travelers',
    });
    expect(travelerInput).toHaveAttribute(
      'aria-describedby',
      'traveler-count-hint',
    );
    expect(
      screen.getByText('Choose between 1 and 20 travelers.'),
    ).toBeInTheDocument();
    const estimate = screen.getByText(
      (_, element) => element?.getAttribute('aria-live') === 'polite',
    );
    expect(estimate).toHaveTextContent(
      `Estimated total for 1 traveler: ${formatUSD(3450)}`,
    );
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Travelers' }), {
      target: { value: '3' },
    });
    expect(estimate).toHaveTextContent(
      `Estimated total for 3 travelers: ${formatUSD(10350)}`,
    );
  });
});

describe('PackageDetailPage sharing', () => {
  beforeEach(() => {
    vi.mocked(fetchPackage).mockResolvedValue(travelPackage);
  });

  it('uses the native share sheet when available', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: share,
    });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Share package' }));

    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({
        title: travelPackage.title,
        text: 'Japan Cultural Trail — Kyoto',
        url: window.location.href,
      }),
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Package shared.');
  });

  it('copies the link when native sharing is unavailable', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Share package' }));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      window.location.href,
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Package link copied.',
    );
  });

  it('shows helpful feedback if sharing and copying fail', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('Blocked')) },
    });
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Share package' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not copy the package link',
    );
  });
});