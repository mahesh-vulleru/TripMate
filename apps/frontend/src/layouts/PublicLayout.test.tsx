import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './PublicLayout';

describe('PublicLayout', () => {
  it('provides a skip link to the main content', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<h1>TripMate home</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main-content'
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });

  it('closes the mobile menu after navigating to a page', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<h1>TripMate home</h1>} />
            <Route path="/packages" element={<h1>Packages</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    const menu = screen.getByText('Menu').closest('details');
    fireEvent.click(screen.getByText('Menu'));
    expect(menu).toHaveAttribute('open');

    fireEvent.click(
      within(
        screen.getByRole('navigation', { name: 'Mobile public navigation' })
      ).getByRole('link', { name: 'Travel packages' })
    );

    expect(await screen.findByRole('heading', { name: 'Packages' })).toBeInTheDocument();
    expect(menu).not.toHaveAttribute('open');
  });

  it('marks the active page in both public navigation menus', () => {
    render(
      <MemoryRouter initialEntries={['/packages']}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/packages" element={<h1>Packages</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(
      within(screen.getByRole('navigation', { name: 'Public navigation' })).getByRole(
        'link',
        { name: 'Travel packages' }
      )
    ).toHaveAttribute('aria-current', 'page');

    fireEvent.click(screen.getByText('Menu'));
    expect(
      within(
        screen.getByRole('navigation', { name: 'Mobile public navigation' })
      ).getByRole('link', { name: 'Travel packages' })
    ).toHaveAttribute('aria-current', 'page');
  });
});
