import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface AgentItinerary {
  id: string;
  client: string;
  destination: string;
  status: string;
}

function parseItineraries(value: unknown): AgentItinerary[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is AgentItinerary =>
      typeof item === 'object' &&
      item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'client' in item && typeof item.client === 'string' &&
      'destination' in item && typeof item.destination === 'string' &&
      'status' in item && typeof item.status === 'string'
  );
}

export function AgentItineraryOverview({ itineraries: source }: { itineraries: unknown }) {
  const itineraries = useMemo(() => parseItineraries(source), [source]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const statuses = useMemo(() => [...new Set(itineraries.map(({ status }) => status))], [itineraries]);
  const normalizedSearch = search.trim().toLowerCase();
  const visibleItineraries = itineraries.filter(({ client, destination, status }) => {
    const matchesSearch = !normalizedSearch || `${client} ${destination}`.toLowerCase().includes(normalizedSearch);
    return matchesSearch && (statusFilter === 'All statuses' || status === statusFilter);
  });

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Client itineraries</CardTitle>
          <CardDescription>See which trips are being planned and where each client is headed.</CardDescription>
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(12rem,1fr)_auto]">
          <label className="sr-only" htmlFor="agent-itinerary-search">Search itineraries</label>
          <input
            className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground"
            id="agent-itinerary-search"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search client or destination"
            type="search"
            value={search}
          />
          <label className="sr-only" htmlFor="agent-itinerary-status">Filter itineraries by status</label>
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            id="agent-itinerary-status"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option>All statuses</option>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {visibleItineraries.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            {itineraries.length === 0
              ? 'No itinerary records are available in this demo workspace.'
              : 'No itineraries match your search and status filter.'}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visibleItineraries.map(({ id, client, destination, status }) => (
              <li key={id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{destination}</p>
                    <p className="mt-1 text-sm text-muted-foreground">For {client}</p>
                  </div>
                  <Badge variant={status.toLowerCase() === 'drafting' ? 'secondary' : 'default'}>{status}</Badge>
                </div>
                <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">Itinerary {id}</p>
              </li>
            ))}
          </ul>
        )}
        <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
          Showing {visibleItineraries.length} of {itineraries.length} itineraries
        </p>
      </CardContent>
    </Card>
  );
}
