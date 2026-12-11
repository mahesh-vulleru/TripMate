import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentReservationOverview } from './AgentReservationOverview';

const reservations = [
  { id: 'ag-res-1', client: 'David & Claire Kim', package: 'Nordic Fjords', status: 'Confirmed' },
  { id: 'ag-res-2', client: 'Priya Nair', package: 'Japan Cultural Trail', status: 'Pending' },
];

describe('AgentReservationOverview', () => {
  it('renders persisted reservation details and filters by status', () => {
    render(<AgentReservationOverview reservations={reservations} />);

    expect(screen.getByText('David & Claire Kim')).toBeInTheDocument();
    expect(screen.getByText('Nordic Fjords')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter reservations by status' }), {
      target: { value: 'Pending' },
    });

    expect(screen.getByText('Priya Nair')).toBeInTheDocument();
    expect(screen.queryByText('David & Claire Kim')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 of 2 reservations')).toBeInTheDocument();
  });

  it('shows a useful empty state when there are no valid reservation records', () => {
    render(<AgentReservationOverview reservations={null} />);
    expect(screen.getByText(/No reservation records are available/)).toBeInTheDocument();
  });
});
