import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  LoaderCircle,
  MapPin,
  Plus,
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

interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming';
}

interface TripsPayload {
  trips: Trip[];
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

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function getTomorrow(): string {
  const tomorrow = new Date(`${getToday()}T00:00:00.000Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
}

function formatDateRange(startDate: string, endDate: string): string {
  const formatter = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${formatter.format(new Date(`${startDate}T00:00:00.000Z`))} – ${formatter.format(
    new Date(`${endDate}T00:00:00.000Z`)
  )}`;
}

function daysUntil(startDate: string): number {
  const today = new Date(`${getToday()}T00:00:00.000Z`);
  const start = new Date(`${startDate}T00:00:00.000Z`);
  return Math.max(0, Math.round((start.getTime() - today.getTime()) / 86_400_000));
}

function TripCard({ trip, index }: { trip: Trip; index: number }) {
  const countdown = daysUntil(trip.startDate);

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-y-0 left-0 w-1 ${index === 0 ? 'bg-primary' : 'bg-gold-400'}`} />
      <CardContent className="p-5 pl-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-bold text-charcoal-900">{trip.title}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0 text-gold-600" />
              <span className="truncate">{trip.destination}</span>
            </p>
          </div>
          <Badge variant={index === 0 ? 'default' : 'secondary'}>
            {countdown === 0 ? 'Departs today' : `${countdown} days`}
          </Badge>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-charcoal-700">
          <CalendarDays className="h-4 w-4 text-gold-600" />
          {formatDateRange(trip.startDate, trip.endDate)}
        </div>
      </CardContent>
    </Card>
  );
}

export function UpcomingTripsSection() {
  const user = useAuthStore((state) => state.user);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [readOnly, setReadOnly] = useState(Boolean(user?.isDemo));
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<TripForm>({
    ...EMPTY_FORM,
    startDate: getToday(),
    endDate: getTomorrow(),
  });
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadTrips = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await apiClient.get<ApiSuccessResponse<TripsPayload>>('/trips/upcoming');
      setTrips(response.data.data.trips.slice(0, 3));
      setReadOnly(response.data.data.readOnly || Boolean(user?.isDemo));
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Could not load upcoming trips.'));
    } finally {
      setIsLoading(false);
    }
  }, [user?.isDemo]);

  useEffect(() => {
    void loadTrips();
  }, [loadTrips]);

  const handleCreateTrip = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    setIsSaving(true);

    try {
      const response = await apiClient.post<ApiSuccessResponse<{ trip: Trip }>>('/trips', form);
      setTrips((current) =>
        [...current, response.data.data.trip]
          .sort((left, right) => left.startDate.localeCompare(right.startDate))
          .slice(0, 3)
      );
      setIsFormOpen(false);
      setForm({ ...EMPTY_FORM, startDate: getToday(), endDate: getTomorrow() });
      setNotice(`${form.title} was added to your upcoming trips.`);
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Could not save your trip. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-4" aria-labelledby="upcoming-trips-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/20 text-charcoal-900">
              <Compass className="h-5 w-5" />
            </span>
            <h2
              id="upcoming-trips-heading"
              className="text-xl font-bold tracking-tight text-charcoal-900"
            >
              Upcoming Trips
            </h2>
            {!isLoading && trips.length > 0 && <Badge>{trips.length}</Badge>}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Your next departures, all in one place.
          </p>
        </div>
        {!readOnly && (
          <Button
            variant="outline"
            onClick={() => {
              setIsFormOpen((isOpen) => !isOpen);
              setFormError(null);
            }}
          >
            {isFormOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {isFormOpen ? 'Close form' : 'Add a trip'}
          </Button>
        )}
      </div>

      {readOnly && (
        <div className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-charcoal-800">
          You&apos;re viewing isolated demo trips. Demo accounts can&apos;t add or change trips.
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-green-700/20 bg-green-700/5 px-4 py-3 text-sm text-green-800" role="status">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {isFormOpen && !readOnly && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add an upcoming trip</CardTitle>
            <CardDescription>Save your destination and dates to your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTrip} className="grid gap-4 sm:grid-cols-2">
              {formError && (
                <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive sm:col-span-2" role="alert">
                  {formError}
                </p>
              )}
              <div className="space-y-1.5">
                <label htmlFor="upcoming-trip-title" className="text-sm font-medium">
                  Trip name
                </label>
                <Input
                  id="upcoming-trip-title"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Summer in Kyoto"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="upcoming-trip-destination" className="text-sm font-medium">
                  Destination
                </label>
                <Input
                  id="upcoming-trip-destination"
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.destination}
                  onChange={(event) => setForm({ ...form, destination: event.target.value })}
                  placeholder="Kyoto, Japan"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="upcoming-trip-start" className="text-sm font-medium">
                  Departure date
                </label>
                <Input
                  id="upcoming-trip-start"
                  type="date"
                  required
                  min={getToday()}
                  value={form.startDate}
                  onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="upcoming-trip-end" className="text-sm font-medium">
                  Return date
                </label>
                <Input
                  id="upcoming-trip-end"
                  type="date"
                  required
                  min={form.startDate || getToday()}
                  value={form.endDate}
                  onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                />
              </div>
              <div className="flex justify-end pt-1 sm:col-span-2">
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

      {isLoading ? (
        <div className="flex min-h-32 items-center justify-center gap-3 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading upcoming trips...
        </div>
      ) : loadError ? (
        <Card>
          <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-destructive" role="alert">{loadError}</p>
            <Button variant="outline" size="sm" onClick={() => void loadTrips()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : trips.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {trips.map((trip, index) => <TripCard key={trip.id} trip={trip} index={index} />)}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center px-6 py-8 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/20 text-charcoal-900">
              <CalendarDays className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-bold text-charcoal-900">No upcoming trips yet</h3>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Add your next destination and dates to keep your travel plans close at hand.
            </p>
            {!readOnly && (
              <Button className="mt-4" onClick={() => setIsFormOpen(true)}>
                <Sparkles className="h-4 w-4" />
                Plan a trip
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
}
