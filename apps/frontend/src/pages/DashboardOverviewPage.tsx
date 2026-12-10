import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Compass,
  LoaderCircle,
  MapPin,
  Plus,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { apiClient, type ApiSuccessResponse, getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { AITripPlanner } from '@/features/trips/AITripPlanner';

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'completed';
}

interface TripOverview {
  trips: Trip[];
  stats: {
    totalTrips: number;
    upcomingTrips: number;
    completedTrips: number;
    destinations: number;
  };
  nextDeparture: string | null;
  readOnly: boolean;
}

interface TripForm {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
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

function getTripDurationDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00.000Z`).getTime();
  const end = new Date(`${endDate}T00:00:00.000Z`).getTime();
  return Math.max(1, Math.floor((end - start) / 86_400_000) + 1);
}

function TripCard({ trip }: { trip: Trip }) {
  const isUpcoming = trip.status === 'upcoming';
  const durationDays = getTripDurationDays(trip.startDate, trip.endDate);

  return (
    <Card className="h-full overflow-hidden">
      <div className={`h-1 ${isUpcoming ? 'bg-primary' : 'bg-charcoal-700'}`} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <h3 className="truncate font-bold text-charcoal-900" title={trip.title}>
              {trip.title}
            </h3>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate" title={trip.destination}>
                {trip.destination}
              </span>
            </p>
          </div>
          <Badge variant={isUpcoming ? 'default' : 'secondary'}>
            {isUpcoming ? 'Upcoming' : 'Completed'}
          </Badge>
        </div>
        <div className="mt-5 flex items-center gap-2 text-sm text-charcoal-700">
          <CalendarDays className="h-4 w-4 text-gold-600" />
          <span>{formatDateRange(trip.startDate, trip.endDate)}</span>
        </div>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Clock3 className="h-4 w-4 text-gold-600" />
          {durationDays} {durationDays === 1 ? 'day' : 'days'}
        </p>
      </CardContent>
    </Card>
  );
}

export function DashboardOverviewPage() {
  const user = useAuthStore((state) => state.user);
  const [overview, setOverview] = useState<TripOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [form, setForm] = useState<TripForm>(EMPTY_FORM);

  const loadOverview = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setLoadError(null);
    try {
      const response = await apiClient.get<ApiSuccessResponse<TripOverview>>('/trips/overview');
      setOverview(response.data.data);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Could not load your trip overview.'));
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleCreateTrip = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError(null);
    setSuccessMessage(null);
    setIsSaving(true);
    try {
      const trip = {
        ...form,
        title: form.title.trim(),
        destination: form.destination.trim(),
      };
      await apiClient.post('/trips', trip);
      setForm(EMPTY_FORM);
      setIsCreateOpen(false);
      setSuccessMessage(`${trip.title} was added to your trips.`);
      await loadOverview(false);
    } catch (error) {
      setCreateError(getApiErrorMessage(error, 'Could not save your trip. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const firstName = user?.name.trim().split(/\s+/)[0] ?? 'traveler';
  const upcomingTrips =
    overview?.trips
      .filter((trip) => trip.status === 'upcoming')
      .sort((first, second) => first.startDate.localeCompare(second.startDate)) ?? [];
  const completedTrips =
    overview?.trips
      .filter((trip) => trip.status === 'completed')
      .sort((first, second) => second.endDate.localeCompare(first.endDate)) ?? [];

  if (isLoading && !overview) {
    return (
      <div
        className="flex min-h-72 items-center justify-center gap-3 text-sm text-muted-foreground"
        role="status"
      >
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading your travel overview...
      </div>
    );
  }

  if (loadError && !overview) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>We couldn&apos;t load your trips</CardTitle>
          <CardDescription>{loadError}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => void loadOverview()}>
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!overview) return null;

  const statCards = [
    { label: 'Total trips', value: overview.stats.totalTrips, note: 'Your journeys in one place', icon: Compass },
    { label: 'Upcoming', value: overview.stats.upcomingTrips, note: 'Ready for the next adventure', icon: CalendarDays },
    { label: 'Completed', value: overview.stats.completedTrips, note: 'Memories made along the way', icon: CheckCircle2 },
    { label: 'Destinations', value: overview.stats.destinations, note: 'Places on your travel map', icon: MapPin },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section
        id="dashboard-overview"
        className="relative scroll-mt-6 overflow-hidden rounded-3xl bg-charcoal-900 px-6 py-7 text-cream-50 shadow-lg sm:px-8 sm:py-9"
      >
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[36px] border-gold-500/15" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge variant="dark" className="border border-cream-50/20">
              <Sparkles className="mr-1.5 h-3.5 w-3.5 text-gold-400" />
              Traveler overview
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-cream-200 sm:text-base">
              Keep your journeys organized and see what&apos;s coming up next.
            </p>
            {overview.nextDeparture && (
              <p className="flex items-center gap-2 text-sm font-medium text-gold-400">
                <CalendarDays className="h-4 w-4" />
                Next departure {formatDate(overview.nextDeparture)}
              </p>
            )}
          </div>
          {overview.readOnly ? (
            <Badge variant="dark" className="w-fit border border-cream-50/20 px-3 py-1.5">
              Read-only demo
            </Badge>
          ) : (
            <Button
              size="lg"
              className="shrink-0"
              aria-expanded={isCreateOpen}
              onClick={() => {
                setIsCreateOpen(true);
                setCreateError(null);
              }}
            >
              <Plus className="h-4 w-4" />
              Plan a trip
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </section>

      {overview.readOnly && (
        <div className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-charcoal-800">
          You&apos;re viewing isolated demo trips. Changes are disabled in demo mode.
        </div>
      )}

      {loadError && (
        <div
          className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <span>{loadError}</span>
          <Button variant="outline" size="sm" onClick={() => void loadOverview()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      )}

      {successMessage && (
        <div
          className="flex items-center gap-2 rounded-xl border border-green-700/20 bg-green-700/5 px-4 py-3 text-sm text-green-800"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMessage}
        </div>
      )}

      <section aria-label="Trip statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, note, icon: Icon }) => {
          const isShortcut = label === 'Upcoming' || label === 'Completed';
          const card = (
            <Card className={isShortcut ? 'h-full transition-shadow hover:shadow-md' : 'h-full'}>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{label}</p>
                  <p className="mt-2 text-3xl font-extrabold tracking-tight text-charcoal-900">
                    {value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{note}</p>
                  {label === 'Upcoming' && (
                    <p className="mt-2 text-xs font-semibold text-charcoal-800">View trip list</p>
                  )}
                  {label === 'Completed' && (
                    <p className="mt-2 text-xs font-semibold text-charcoal-800">View past journeys</p>
                  )}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-charcoal-900">
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );

          return label === 'Upcoming' ? (
            <a
              key={label}
              href="#upcoming-trips-heading"
              aria-label={`Upcoming trips: ${value}. View trip list`}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {card}
            </a>
          ) : label === 'Completed' ? (
            <a
              key={label}
              href="#past-journeys"
              aria-label={`Completed trips: ${value}. View past journeys`}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {card}
            </a>
          ) : (
            <div key={label}>{card}</div>
          );
        })}
      </section>

      {isCreateOpen && !overview.readOnly && (
        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Plan a new trip</CardTitle>
              <CardDescription className="mt-1">
                Add the basics now. You can build out the details as you go.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Close trip form"
              onClick={() => {
                setIsCreateOpen(false);
                setCreateError(null);
                setForm(EMPTY_FORM);
              }}
              disabled={isSaving}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreateTrip}
              aria-busy={isSaving}
              className="grid gap-4 sm:grid-cols-2"
            >
              {createError && (
                <div className="sm:col-span-2" role="alert">
                  <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {createError}
                  </p>
                </div>
              )}
              <div className="space-y-1.5">
                <label htmlFor="trip-title" className="text-sm font-medium">
                  Trip name
                </label>
                <Input
                  id="trip-title"
                  name="title"
                  autoFocus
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
                  name="destination"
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
                  name="startDate"
                  type="date"
                  required
                  min={today}
                  value={form.startDate}
                  onChange={(event) => {
                    const startDate = event.target.value;
                    setForm((current) => ({
                      ...current,
                      startDate,
                      endDate: current.endDate && current.endDate < startDate ? '' : current.endDate,
                    }));
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="trip-end-date" className="text-sm font-medium">
                  End date
                </label>
                <Input
                  id="trip-end-date"
                  name="endDate"
                  type="date"
                  required
                  min={form.startDate || today}
                  value={form.endDate}
                  onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                />
              </div>
              <div className="flex flex-col-reverse gap-2 pt-1 sm:col-span-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setCreateError(null);
                    setForm(EMPTY_FORM);
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Saving trip...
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

      <section
        id="upcoming-trips"
        className="scroll-mt-6 space-y-4"
        aria-labelledby="upcoming-trips-heading"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              id="upcoming-trips-heading"
              tabIndex={-1}
              className="text-xl font-bold tracking-tight text-charcoal-900"
            >
              Upcoming trips
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your next adventures, all in one place.
            </p>
          </div>
          {isLoading && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              Updating
            </span>
          )}
        </div>
        {upcomingTrips.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {upcomingTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center px-6 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-charcoal-900">
                <Compass className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-bold text-charcoal-900">
                Your next adventure starts here
              </h3>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Add a destination and dates to start organizing your next trip.
              </p>
              {!overview.readOnly && (
                <Button
                  className="mt-5"
                  aria-expanded={isCreateOpen}
                  onClick={() => setIsCreateOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  {overview.stats.totalTrips > 0 ? 'Plan your next trip' : 'Plan your first trip'}
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </section>

      <section
        id="past-journeys"
        className="scroll-mt-6 space-y-4"
        aria-labelledby="completed-trips-heading"
      >
        <div>
          <h2
            id="completed-trips-heading"
            className="text-xl font-bold tracking-tight text-charcoal-900"
          >
            Past journeys
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A little inspiration from where you&apos;ve been.
          </p>
        </div>
        {completedTrips.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {completedTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="px-6 py-8 text-center">
              <h3 className="font-semibold text-charcoal-900">No past journeys yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Completed trips will appear here after you travel.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="space-y-4" aria-labelledby="ai-planner-entry-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="ai-planner-entry-heading"
              className="text-xl font-bold tracking-tight text-charcoal-900"
            >
              Plan with AI
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a day-by-day itinerary around your dates and interests.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setIsPlannerOpen((open) => !open)}
            aria-expanded={isPlannerOpen}
          >
            <Sparkles className="h-4 w-4" />
            {isPlannerOpen ? 'Close AI trip planner' : 'Open AI trip planner'}
          </Button>
        </div>
        {isPlannerOpen && <AITripPlanner />}
      </section>
    </div>
  );
}