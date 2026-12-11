import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { RoleDashboardPage } from './RoleDashboardPage';

const state = vi.hoisted(() => ({ demo: true, role: 'travel_agent' }));
vi.mock('@/store/authStore', () => ({ useAuthStore: () => ({ user: { email: 'agent@example.com', role: state.role, isDemo: state.demo } }) }));
vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return { ...actual, apiClient: { get: vi.fn() } };
});

beforeEach(() => {
  state.demo = true;
  state.role = 'travel_agent';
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

  it('loads customer support demo data into a searchable, filterable ticket queue', async () => {
    state.role = 'customer_support';
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { data: { role: 'customer_support', readOnly: true, sampleData: {
      supportTickets: [
        { id: 'tkt-101', subject: 'Flight delay rebooking assistance', priority: 'High', status: 'Open' },
        { id: 'tkt-102', subject: 'Invoice copy request', priority: 'Low', status: 'Resolved' },
      ],
      customerConversations: [{ id: 'conv-1', customer: 'Nadia Patel', lastMessage: 'Thanks for the update', channel: 'Live Chat' }],
      refundRequests: [{ id: 'ref-1', bookingId: 'BK-9921', amount: '$320', reason: 'Weather cancellation', status: 'Pending Review' }],
      complaintRecords: [{ id: 'cmp-1', category: 'Transfer Delay', severity: 'Medium', resolution: 'Voucher issued' }],
    } } } });

    render(<RoleDashboardPage title="Customer Support Dashboard" description="Review support records." roleKey="customer_support" />);
    expect(await screen.findByRole('heading', { name: 'Ticket overview' })).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith('/demo/customer_support', { signal: expect.any(AbortSignal) });
    expect(screen.getByRole('button', { name: /Flight delay rebooking assistance/ })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter tickets by status' }), { target: { value: 'resolved' } });
    expect(screen.getByRole('button', { name: /Invoice copy request/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Flight delay rebooking assistance/ })).not.toBeInTheDocument();
    expect(screen.getByText('Nadia Patel')).toBeInTheDocument();
  });
});
