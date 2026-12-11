import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgentItineraryOverview } from './AgentItineraryOverview';

const itineraries = [
  { id: 'ag-it-1', client: 'Priya Nair', destination: 'Tokyo & Kyoto', status: 'Drafting' },
  { id: 'ag-it-2', client: 'David Kim', destination: 'Oslo & Bergen', status: 'Ready' },
];

describe('AgentItineraryOverview', () => {
  it('shows itinerary details and searches by destination or client', () => {
    render(<AgentItineraryOverview itineraries={itineraries} />);

    expect(screen.getByText('Tokyo & Kyoto')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search itineraries' }), {
      target: { value: 'bergen' },
    });

    expect(screen.getByText('Oslo & Bergen')).toBeInTheDocument();
    expect(screen.queryByText('Tokyo & Kyoto')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 of 2 itineraries')).toBeInTheDocument();
  });

  it('filters by status and reports when no records match', () => {
    render(<AgentItineraryOverview itineraries={itineraries} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter itineraries by status' }), {
      target: { value: 'Drafting' },
    });

    expect(screen.getByText('Priya Nair', { exact: false })).toBeInTheDocument();
    expect(screen.queryByText('Oslo & Bergen')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search itineraries' }), {
      target: { value: 'Reykjavik' },
    });
    expect(screen.getByText('No itineraries match your search and status filter.')).toBeInTheDocument();
  });
});
