import { ArrowLeft, CalendarDays, Clock3, Compass, MapPin, RefreshCw, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { apiClient, type ApiSuccessResponse, getApiErrorMessage } from '@/lib/api';

interface TravelerTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'completed';
}

interface TripOverviewResponse {
  trips: TravelerTrip[];
  readOnly: boolean;
}

interface TravelerTripsPageProps {
  status: TravelerTrip['status'];
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function getDuration(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00.000Z`).getTime();
  const end = new Date(`${endDate}T00:00:00.000Z`).getTime();
  return Math.max(1, Math.floor((end - start) / 86_400_000) + 1);
}

export function TravelerTripsPage({ status }: TravelerTripsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trips, setTrips] = useState<TravelerTrip[]>([]);
  const [readOnly, setReadOnly] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const isUpcoming = status === 'upcoming';
  const search = searchParams.get('q') ?? '';
  const defaultSort = isUpcoming ? 'date-asc' : 'date-desc';
  const sort = searchParams.get('sort') === 'date-asc' || searchParams.get('sort') === 'date-desc'
    ? searchParams.get('sort')!
    : defaultSort;

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    void apiClient.get<ApiSuccessResponse<TripOverviewResponse>>('/trips/overview', { signal: controller.signal })
      .then((response) => {
        const matchingTrips = response.data.data.trips.filter((trip) => trip.status === status);
        setTrips(isUpcoming ? matchingTrips : matchingTrips.reverse());
        setReadOnly(response.data.data.readOnly);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(reason, 'Could not load your trips.'));
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [isUpcoming, retry, status]);

  const title = isUpcoming ? 'Upcoming trips' : 'Past journeys';
  const visibleTrips = trips
    .filter((trip) => `${trip.title} ${trip.destination}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
    .sort((left, right) => sort === 'date-asc'
      ? left.startDate.localeCompare(right.startDate)
      : right.startDate.localeCompare(left.startDate));
  const hasFilters = Boolean(search) || sort !== defaultSort;

  const updateFilter = (key: 'q' | 'sort', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value && !(key === 'sort' && value === defaultSort)) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link to="/dashboard" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-charcoal-800 hover:underline">
            <ArrowLeft className="h-4 w-4" />Traveler overview
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-charcoal-900">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isUpcoming ? 'Your upcoming departures and travel dates.' : 'A record of the places you have explored.'}
          </p>
        </div>
        {readOnly && <Badge variant="secondary">Read-only demo</Badge>}
      </div>

      {!isLoading && !error && trips.length > 0 && (
        <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Search {title.toLowerCase()} by trip or destination</span>
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search trips or destinations" value={search} onChange={(event) => updateFilter('q', event.target.value)} />
          </label>
          <label>
            <span className="sr-only">Sort {title.toLowerCase()}</span>
            <select aria-label={`Sort ${title.toLowerCase()}`} value={sort} onChange={(event) => updateFilter('sort', event.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm sm:min-w-48">
              {isUpcoming ? <><option value="date-asc">Soonest departure</option><option value="date-desc">Farthest departure</option></> : <><option value="date-desc">Most recent first</option><option value="date-asc">Oldest first</option></>}
            </select>
          </label>
          {hasFilters && <Button type="button" variant="ghost" onClick={() => setSearchParams({}, { replace: true })}>Clear filters</Button>}
        </div>
      )}

      {!isLoading && !error && trips.length > 0 && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {visibleTrips.length} of {trips.length} {trips.length === 1 ? 'trip' : 'trips'}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label={`Loading ${title.toLowerCase()}`}>
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-40 animate-pulse rounded-xl border border-border bg-card" />)}
        </div>
      ) : error ? (
        <Card><CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button variant="outline" onClick={() => setRetry((value) => value + 1)}><RefreshCw className="h-4 w-4" />Try again</Button>
        </CardContent></Card>
      ) : trips.length === 0 ? (
        <Card className="border-dashed"><CardContent className="flex flex-col items-center px-6 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-charcoal-900"><Compass className="h-6 w-6" /></span>
          <h2 className="mt-4 text-lg font-bold text-charcoal-900">{isUpcoming ? 'No upcoming trips yet' : 'No past journeys yet'}</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {isUpcoming ? 'Plan a trip and it will be easy to find here.' : 'Completed trips will appear here after you travel.'}
          </p>
          {isUpcoming && !readOnly && <Link to="/dashboard" className="mt-5"><Button>Plan a trip</Button></Link>}
        </CardContent></Card>
      ) : visibleTrips.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center py-12 text-center">
          <h2 className="text-lg font-bold text-charcoal-900">No trips match your search</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try another trip name or destination.</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTrips.map((trip) => (
            <Card key={trip.id} className="overflow-hidden">
              <div className={`h-1 ${isUpcoming ? 'bg-primary' : 'bg-charcoal-700'}`} />
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-charcoal-900">{trip.title}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-4 w-4 shrink-0" />{trip.destination}</p>
                  </div>
                  <Badge variant={isUpcoming ? 'default' : 'secondary'}>{isUpcoming ? 'Upcoming' : 'Completed'}</Badge>
                </div>
                <p className="flex items-center gap-2 text-sm text-charcoal-700"><CalendarDays className="h-4 w-4 text-gold-600" />{formatDate(trip.startDate)} – {formatDate(trip.endDate)}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="h-4 w-4 text-gold-600" />{getDuration(trip.startDate, trip.endDate)} days</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
