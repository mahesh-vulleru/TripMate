import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface AgentReservation {
  id: string;
  client: string;
  package: string;
  status: string;
}

function parseReservations(value: unknown): AgentReservation[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is AgentReservation =>
      typeof item === 'object' &&
      item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'client' in item && typeof item.client === 'string' &&
      'package' in item && typeof item.package === 'string' &&
      'status' in item && typeof item.status === 'string'
  );
}

export function AgentReservationOverview({ reservations: source }: { reservations: unknown }) {
  const reservations = useMemo(() => parseReservations(source), [source]);
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const statuses = useMemo(() => [...new Set(reservations.map(({ status }) => status))], [reservations]);
  const visibleReservations = statusFilter === 'All statuses'
    ? reservations
    : reservations.filter(({ status }) => status === statusFilter);

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Reservation overview</CardTitle>
          <CardDescription>Review the reservations in this read-only demo workspace.</CardDescription>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Status</span>
          <select
            aria-label="Filter reservations by status"
            className="h-10 rounded-md border border-input bg-background px-3 text-foreground"
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option>All statuses</option>
            {statuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </CardHeader>
      <CardContent>
        {visibleReservations.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            {reservations.length === 0
              ? 'No reservation records are available in this demo workspace.'
              : `No reservations with ${statusFilter.toLowerCase()} status.`}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visibleReservations.map(({ id, client, package: packageName, status }) => (
              <li key={id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{client}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{packageName}</p>
                  </div>
                  <Badge>{status}</Badge>
                </div>
                <p className="mt-4 text-xs text-muted-foreground">Reservation {id}</p>
              </li>
            ))}
          </ul>
        )}
        <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
          Showing {visibleReservations.length} of {reservations.length} reservations
        </p>
      </CardContent>
    </Card>
  );
}
