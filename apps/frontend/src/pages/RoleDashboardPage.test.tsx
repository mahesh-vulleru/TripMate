import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { RoleDashboardPage } from './RoleDashboardPage';

const state = vi.hoisted(() => ({ demo: true }));
vi.mock('@/store/authStore', () => ({ useAuthStore: () => ({ user: { email: 'agent@example.com', role: 'travel_agent', isDemo: state.demo } }) }));
vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return { ...actual, apiClient: { get: vi.fn() } };
});

beforeEach(() => {
  state.demo = true;
  vi.mocked(apiClient.get).mockReset().mockResolvedValue({ data: { data: { role: 'travel_agent', readOnly: true, sampleData: { customers: [{ id: 'c1', name: 'Priya Nair', tier: 'VIP' }, { id: 'c2', name: 'David Kim', tier: 'Standard' }], revenueSummaries: { monthlyRevenue: '$1200' } } } } });
});

describe('RoleDashboardPage', () => {
  it('shows searchable read-only sample records for specialist demo dashboards', async () => {
    render(<RoleDashboardPage title="Travel Agent Dashboard" description="Manage client itineraries." roleKey="travel_agent" />);
    expect(await screen.findByText('Priya Nair')).toBeInTheDocument();
    expect(screen.getByText('Sample records').nextElementSibling).toHaveTextContent('2');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search workspace records' }), { target: { value: 'VIP' } });
    expect(screen.getByText('Priya Nair')).toBeInTheDocument();
    expect(screen.queryByText('David Kim')).not.toBeInTheDocument();
  });

  it('provides live catalog links for non-demo role accounts', async () => {
    state.demo = false;
    render(<MemoryRouter><RoleDashboardPage title="Travel Agent Dashboard" description="Manage client itineraries." roleKey="travel_agent" /></MemoryRouter>);
    expect(screen.getByRole('link', { name: /Browse packages/ })).toHaveAttribute('href', '/packages');
    expect(screen.getByText(/not connected to the current backend API/)).toBeInTheDocument();
  });
});
