import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '@/store/authStore';
import { UserLayout } from './UserLayout';

describe('UserLayout navigation', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: {
        id: 'user-1', name: 'Taylor Traveler', email: 'taylor@example.com', role: 'user',
        avatarUrl: null, isActive: true, createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
  });

  it('provides quick links to dashboard sections and destination exploration', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes><Route element={<UserLayout />}><Route path="/dashboard" element={<h1>Dashboard</h1>} /></Route></Routes>
      </MemoryRouter>,
    );

    const desktopNav = within(screen.getByRole('navigation', { name: 'Traveler navigation' }));
    expect(desktopNav.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '/dashboard#dashboard-overview');
    expect(desktopNav.getByRole('link', { name: 'Upcoming trips' })).toHaveAttribute('href', '/dashboard/trips/upcoming');
    expect(desktopNav.getByRole('link', { name: 'Past journeys' })).toHaveAttribute('href', '/dashboard/trips/past');
    expect(desktopNav.getByRole('link', { name: 'Explore destinations' })).toHaveAttribute('href', '/explore');
    expect(screen.getByRole('navigation', { name: 'Quick traveler navigation' })).toBeInTheDocument();
  });

  it('provides a skip link to the main content', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<h1>Dashboard</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });
});
