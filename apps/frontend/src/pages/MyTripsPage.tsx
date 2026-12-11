import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Compass,
  LoaderCircle,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { apiClient, type ApiSuccessResponse, getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

type TripStatus = 'upcoming' | 'completed';
type TripFilter = 'all' | TripStatus;

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  createdAt?: string;
}

interface TripForm {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
}

interface TripsPayload {
  trips: Trip[];
  readOnly: boolean;
}

const EMPTY_FORM: TripForm = {
  title: '',
  destination: '',
  startDate: '',
  endDate: '',
};

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function formatDateRange(startDate: string, endDate: string): string {
  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

function getDuration(startDate: string, endDate: string): number {
  return Math.round(
    (Date.parse(`${endDate}T00:00:00.000Z`) - Date.parse(`${startDate}T00:00:00.000Z`)) /
      86_400_000
  ) + 1;
}

function TripCard({
  trip,
  readOnly,
  confirmingDelete,
  deleting,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  trip: Trip;
  readOnly: boolean;
  confirmingDelete: boolean;
  deleting: boolean;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  const isUpcoming = trip.status === 'upcoming';
  const duration = getDuration(trip.startDate, trip.endDate);

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className={`h-1.5 ${isUpcoming ? 'bg-primary' : 'bg-charcoal-700'}`} />
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-charcoal-900">{trip.title}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0 text-gold-600" />
              <span className="truncate">{trip.destination}</span>
            </p>
          </div>
          <Badge variant={isUpcoming ? 'default' : 'secondary'}>
            {isUpcoming ? 'Upcoming' : 'Completed'}
          </Badge>
        </div>

        <p className="mt-5 flex flex-wrap items-center gap-2 text-sm font-medium text-charcoal-800">
          <CalendarDays className="h-4 w-4 text-gold-600" />
          {formatDateRange(trip.startDate, trip.endDate)}
          <span className="text-muted-foreground">
            · {duration} {duration === 1 ? 'day' : 'days'}
          </span>
        </p>

        <details className="group mt-4 rounded-lg bg-cream-100 px-3 py-2">
          <summary className="cursor-pointer text-sm font-semibold text-charcoal-800">
            Trip details
          </summary>
          <dl className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Destination</dt>
              <dd className="text-right font-medium text-charcoal-800">{trip.destination}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="font-medium text-charcoal-800">
                {duration} {duration === 1 ? 'day' : 'days'}
              </dd>
            </div>
            {trip.createdAt && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Added</dt>
                <dd className="font-medium text-charcoal-800">
                  {new Intl.DateTimeFormat(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }).format(new Date(trip.createdAt))}
                </dd>
              </div>
            )}
          </dl>
        </details>

        {!readOnly && (
          <div className="mt-auto pt-4">
            {confirmingDelete ? (
              <div
                className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3"
                role="group"
                aria-label={`Confirm deleting ${trip.title}`}
              >
                <p className="text-sm text-charcoal-800">
                  Delete <span className="font-semibold">{trip.title}</span>? This can&apos;t be undone.
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={onCancelDelete} disabled={deleting}>
                    Keep trip
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={onConfirmDelete}
                    disabled={deleting}
                  >
                    {deleting ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Confirm delete'
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10"
                onClick={onRequestDelete}
              >
                <Trash2 className="h-4 w-4" />
                Delete trip
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function MyTripsPage() {
  const user = useAuthStore((state) => state.user);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [readOnly, setReadOnly] = useState(Boolean(user?.isDemo));
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<TripFilter>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<TripForm>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingTripId, setDeletingTripId] = useState<string | null>(null);
  const [confirmingTripId, setConfirmingTripId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadTrips = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await apiClient.get<ApiSuccessResponse<TripsPayload>>('/trips');
      setTrips(response.data.data.trips);
      setReadOnly(response.data.data.readOnly || Boolean(user?.isDemo));
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Could not load your trips.'));
    } finally {
      setIsLoading(false);
    }
  }, [user?.isDemo]);

  useEffect(() => {
    void loadTrips();
  }, [loadTrips]);

  const filteredTrips = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return trips
      .filter((trip) => filter === 'all' || trip.status === filter)
      .filter(
        (trip) =>
          !normalizedQuery ||
          trip.title.toLocaleLowerCase().includes(normalizedQuery) ||
          trip.destination.toLocaleLowerCase().includes(normalizedQuery)
      )
      .sort((left, right) => {
        if (left.status !== right.status) return left.status === 'upcoming' ? -1 : 1;
        return left.status === 'upcoming'
          ? left.startDate.localeCompare(right.startDate)
          : right.endDate.localeCompare(left.endDate);
      });
  }, [filter, query, trips]);

  const counts = useMemo(
    () => ({
      all: trips.length,
      upcoming: trips.filter((trip) => trip.status === 'upcoming').length,
      completed: trips.filter((trip) => trip.status === 'completed').length,
    }),
    [trips]
  );

  const handleCreateTrip = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setActionError(null);
    setNotice(null);
    setIsSaving(true);
    try {
      const response = await apiClient.post<ApiSuccessResponse<{ trip: Trip }>>('/trips', form);
      setTrips((current) => [response.data.data.trip, ...current]);
      setIsFormOpen(false);
      setForm(EMPTY_FORM);
      setFilter('all');
      setQuery('');
      setNotice(`${form.title} was added to My Trips.`);
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Could not save your trip. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTrip = async (trip: Trip) => {
    setActionError(null);
    setNotice(null);
    setDeletingTripId(trip.id);
    try {
      await apiClient.delete(`/trips/${trip.id}`);
      setTrips((current) => current.filter((savedTrip) => savedTrip.id !== trip.id));
      setConfirmingTripId(null);
      setNotice(`${trip.title} was deleted.`);
    } catch (error) {
      setActionError(getApiErrorMessage(error, 'Could not delete this trip. Please try again.'));
    } finally {
      setDeletingTripId(null);
    }
  };

  const statCards = [
    { label: 'All trips', value: counts.all, icon: Compass, note: 'Every journey in one place' },
    { label: 'Upcoming', value: counts.upcoming, icon: CalendarDays, note: 'Your next adventures' },
    { label: 'Completed', value: counts.completed, icon: CheckCircle2, note: 'Places you have explored' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/dashboard"
            className="text-sm font-semibold text-gold-600 hover:text-charcoal-900"
          >
            Traveler home
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal-900 sm:text-4xl">
            My Trips
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Keep your upcoming plans and past journeys organized in one place.
          </p>
        </div>
        {!readOnly && (
          <Button
            size="lg"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => {
              setIsFormOpen(true);
              setFormError(null);
            }}
          >
            <Plus className="h-4 w-4" />
            Add a trip
          </Button>
        )}
      </header>

      {readOnly && (
        <div className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-charcoal-800">
          These are isolated demo trips. They are read-only and are not saved to a traveler account.
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-green-700/20 bg-green-700/5 px-4 py-3 text-sm text-green-800" role="status">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
          {actionError}
        </div>
      )}

      <section aria-label="Trip counts" className="grid gap-4 sm:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, note }) => (
          <Card key={label}>
            <CardContent className="flex items-start justify-between gap-4 p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal-900">
                  {value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{note}</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-charcoal-900">
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </section>

      {isFormOpen && !readOnly && (
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Add a trip</CardTitle>
              <CardDescription className="mt-1">
                Save the essentials now; you can update your plans as they take shape.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Close add trip form"
              onClick={() => {
                setIsFormOpen(false);
                setFormError(null);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTrip} className="grid gap-4 sm:grid-cols-2">
              {formError && (
                <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2" role="alert">
                  {formError}
                </p>
              )}
              <div className="space-y-1.5">
                <label htmlFor="trip-title" className="text-sm font-medium">
                  Trip name
                </label>
                <Input
                  id="trip-title"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Summer in Kyoto"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="trip-destination" className="text-sm font-medium">
                  Destination
                </label>
                <Input
                  id="trip-destination"
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.destination}
                  onChange={(event) => setForm({ ...form, destination: event.target.value })}
                  placeholder="Kyoto, Japan"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="trip-start-date" className="text-sm font-medium">
                  Start date
                </label>
                <Input
                  id="trip-start-date"
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="trip-end-date" className="text-sm font-medium">
                  End date
                </label>
                <Input
                  id="trip-end-date"
                  type="date"
                  required
                  min={form.startDate || undefined}
                  aria-describedby="trip-end-date-hint"
                  value={form.endDate}
                  onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                />
                <p id="trip-end-date-hint" className="text-xs text-muted-foreground">
                  Choose the same day or a later date.
                </p>
              </div>
              <div className="flex flex-col-reverse gap-2 pt-1 sm:col-span-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsFormOpen(false);
                    setForm(EMPTY_FORM);
                    setFormError(null);
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Save trip
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading your trips...
        </div>
      ) : loadError ? (
        <Card className="mx-auto max-w-xl">
          <CardHeader>
            <CardTitle>We couldn&apos;t load your trips</CardTitle>
            <CardDescription>{loadError}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => void loadTrips()}>
              <Clock3 className="h-4 w-4" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <section className="space-y-5" aria-labelledby="trips-list-heading">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 id="trips-list-heading" className="text-xl font-bold tracking-tight text-charcoal-900">
                Your journeys
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {filteredTrips.length} {filteredTrips.length === 1 ? 'trip' : 'trips'} shown
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <div className="relative min-w-0 flex-1 lg:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search trips"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="pl-9"
                  placeholder="Search trips or destinations"
                />
              </div>
              <div className="flex rounded-lg border border-border bg-card p-1" role="group" aria-label="Filter trips">
                {(['all', 'upcoming', 'completed'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filter === value}
                    onClick={() => setFilter(value)}
                    className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold capitalize transition-colors sm:flex-none ${
                      filter === value
                        ? 'bg-charcoal-900 text-cream-50'
                        : 'text-muted-foreground hover:bg-secondary hover:text-charcoal-900'
                    }`}
                  >
                    {`${value === 'all' ? 'All' : value === 'upcoming' ? 'Upcoming' : 'Completed'} (${counts[value]})`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredTrips.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  readOnly={readOnly}
                  confirmingDelete={confirmingTripId === trip.id}
                  deleting={deletingTripId === trip.id}
                  onRequestDelete={() => {
                    setActionError(null);
                    setConfirmingTripId(trip.id);
                  }}
                  onCancelDelete={() => setConfirmingTripId(null)}
                  onConfirmDelete={() => void handleDeleteTrip(trip)}
                />
              ))}
            </div>
          ) : trips.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center px-6 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-charcoal-900">
                  <Compass className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-bold text-charcoal-900">
                  {readOnly ? 'No demo trips available' : 'Your next trip starts here'}
                </h3>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {readOnly
                    ? 'This demo account has no saved trips to display.'
                    : 'Add your destination and dates to keep your plans organized.'}
                </p>
                {!readOnly && (
                  <>
                    <Button className="mt-5" onClick={() => setIsFormOpen(true)}>
                      <Plus className="h-4 w-4" />
                      Add your first trip
                    </Button>
                    <Link
                      to="/explore"
                      className="mt-3 text-sm font-semibold text-charcoal-900 underline"
                    >
                      Explore destinations
                    </Link>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center px-6 py-10 text-center">
                <Search className="h-6 w-6 text-muted-foreground" />
                <h3 className="mt-3 font-bold text-charcoal-900">No trips match your filters</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another search or clear the selected status filter.
                </p>
                <Button
                  className="mt-4"
                  variant="outline"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                >
                  Clear search and filters
                </Button>
              </CardContent>
            </Card>
          )}
        </section>
      )}
    </div>
  );
}
