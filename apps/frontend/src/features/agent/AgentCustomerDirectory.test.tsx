import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentCustomerDirectory } from './AgentCustomerDirectory';

const customers = [
  { id: 'cust-1', name: 'Priya Nair', tier: 'VIP', activeTrips: 2 },
  { id: 'cust-2', name: 'David & Claire Kim', tier: 'Standard', activeTrips: 1 },
];

describe('AgentCustomerDirectory', () => {
  it('searches customer names and shows active-trip counts', () => {
    render(<AgentCustomerDirectory customers={customers} />);

    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('active trips')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search customers' }), {
      target: { value: 'david' },
    });

    expect(screen.getByText('David & Claire Kim')).toBeInTheDocument();
    expect(screen.queryByText('Priya Nair')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 of 2 customers')).toBeInTheDocument();
  });

  it('filters by tier and shows an empty state for unmatched searches', () => {
    render(<AgentCustomerDirectory customers={customers} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter customers by tier' }), {
      target: { value: 'VIP' },
    });

    expect(screen.getByText('Priya Nair')).toBeInTheDocument();
    expect(screen.queryByText('David & Claire Kim')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search customers' }), {
      target: { value: 'missing' },
    });
    expect(screen.getByText('No customers match these filters.')).toBeInTheDocument();
  });
});
