import {
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  LoaderCircle,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { apiClient, type ApiSuccessResponse, getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

type TravelPace = 'relaxed' | 'balanced' | 'packed';
type BudgetLevel = 'budget' | 'moderate' | 'premium';

interface TripPlanInput {
  destination: string;
  startDate: string;
  endDate: string;
  interests: string[];
  pace: TravelPace;
  budget: BudgetLevel;
  travelers: number;
}

interface ItineraryDay {
  date: string;
  title: string;
  activities: string[];
}

interface GeneratedItinerary {
  summary: string;
  days: ItineraryDay[];
}

interface SavedTrip extends TripPlanInput {
  id: string;
  createdAt: string;
  summary?: string;
  days?: ItineraryDay[];
}

interface TripForm {
  destination: string;
  startDate: string;
  endDate: string;
  interests: string;
  pace: TravelPace;
  budget: BudgetLevel;
  travelers: string;
}

interface ActivePlan {
  input: TripPlanInput;
  itinerary: GeneratedItinerary;
}

const fieldClassName =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateValue: string, daysToAdd: number): string {
  if (!dateValue) return '';
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}

function formatDate(dateValue: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${dateValue}T00:00:00.000Z`));
}

function formatDateRange(startDate: string, endDate: string): string {
  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

function initialForm(): TripForm {
  const startDate = getToday();
  return {
    destination: '',
    startDate,
    endDate: addDays(startDate, 2),
    interests: '',
    pace: 'balanced',
    budget: 'moderate',
    travelers: '1',
  };
}

export function AITripPlanner() {
  const user = useAuthStore((state) => state.user);
  const [form, setForm] = useState<TripForm>(initialForm);
  const [activePlan, setActivePlan] = useState<ActivePlan | null>(null);
  const [savedPlanId, setSavedPlanId] = useState<string | null>(null);
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState(!user?.isDemo);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadSavedTrips = useCallback(async () => {
    if (user?.isDemo) {
      setIsLoadingTrips(false);
      return;
    }

    setIsLoadingTrips(true);
    setLoadError(null);
    try {
      const response = await apiClient.get<ApiSuccessResponse<{ trips: SavedTrip[] }>>('/trips');
      setSavedTrips(response.data.data.trips);
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Could not load your saved itineraries.'));
    } finally {
      setIsLoadingTrips(false);
    }
  }, [user?.isDemo]);

  useEffect(() => {
    void loadSavedTrips();
  }, [loadSavedTrips]);

  const updateForm = <K extends keyof TripForm>(key: K, value: TripForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPlanError(null);
    setSaveError(null);
    setActivePlan(null);
    setSavedPlanId(null);
    setIsGenerating(true);

    const input: TripPlanInput = {
      destination: form.destination.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      interests: form.interests
        .split(',')
        .map((interest) => interest.trim())
        .filter(Boolean),
      pace: form.pace,
      budget: form.budget,
      travelers: Number(form.travelers),
    };

    try {
      const response = await apiClient.post<ApiSuccessResponse<{ itinerary: GeneratedItinerary }>>(
        '/trips/plan',
        input,
        { timeout: 45000 }
      );
      setActivePlan({ input, itinerary: response.data.data.itinerary });
    } catch (error) {
      setPlanError(getApiErrorMessage(error, 'Could not generate an itinerary. Please try again.'));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!activePlan) return;

    setSaveError(null);
    setIsSaving(true);
    try {
      const response = await apiClient.post<ApiSuccessResponse<{ trip: SavedTrip }>>('/trips', {
        ...activePlan.input,
        ...activePlan.itinerary,
      });
      setSavedTrips((current) => [
        response.data.data.trip,
        ...current.filter((trip) => trip.id !== response.data.data.trip.id),
      ]);
      setSavedPlanId(response.data.data.trip.id);
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Could not save your itinerary. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="h-1.5 bg-gradient-to-r from-gold-500 via-gold-400 to-cream-200" />
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <Badge>
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                AI-powered
              </Badge>
              <CardTitle className="text-2xl">AI Trip Planner</CardTitle>
              <CardDescription className="max-w-2xl leading-relaxed">
                Share what you love and get a day-by-day itinerary tailored to your dates, travel
                pace, and budget.
              </CardDescription>
            </div>
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/20 text-charcoal-900 sm:flex">
              <Compass className="h-6 w-6" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {user?.isDemo ? (
            <div className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-charcoal-800">
              The planner is available to signed-in travelers. Demo sessions are read-only and
              cannot send requests to the AI provider.
            </div>
          ) : (
            <>
              <form onSubmit={handleGenerate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                  <label htmlFor="planner-destination" className="text-sm font-medium">
                    Where do you want to go?
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="planner-destination"
                      required
                      minLength={2}
                      maxLength={120}
                      value={form.destination}
                      onChange={(event) => updateForm('destination', event.target.value)}
                      className="pl-9"
                      placeholder="e.g. Kyoto, Japan"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="planner-start" className="text-sm font-medium">
                    Start date
                  </label>
                  <Input
                    id="planner-start"
                    type="date"
                    required
                    min={getToday()}
                    value={form.startDate}
                    onChange={(event) => updateForm('startDate', event.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="planner-end" className="text-sm font-medium">
                    End date
                  </label>
                  <Input
                    id="planner-end"
                    type="date"
                    required
                    min={form.startDate || getToday()}
                    max={form.startDate ? addDays(form.startDate, 13) : undefined}
                    value={form.endDate}
                    onChange={(event) => updateForm('endDate', event.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="planner-interests" className="text-sm font-medium">
                    What are you into?
                  </label>
                  <textarea
                    id="planner-interests"
                    required
                    value={form.interests}
                    onChange={(event) => updateForm('interests', event.target.value)}
                    className="min-h-10 w-full resize-y rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder="Food markets, temples, scenic walks"
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate interests with commas. Add at least one.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="planner-travelers" className="text-sm font-medium">
                    Travelers
                  </label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="planner-travelers"
                      type="number"
                      min={1}
                      max={12}
                      required
                      value={form.travelers}
                      onChange={(event) => updateForm('travelers', event.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="planner-pace" className="text-sm font-medium">
                    Travel pace
                  </label>
                  <div className="relative">
                    <select
                      id="planner-pace"
                      value={form.pace}
                      onChange={(event) => updateForm('pace', event.target.value as TravelPace)}
                      className={`${fieldClassName} appearance-none pr-9`}
                    >
                      <option value="relaxed">Relaxed</option>
                      <option value="balanced">Balanced</option>
                      <option value="packed">See as much as possible</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="planner-budget" className="text-sm font-medium">
                    Budget style
                  </label>
                  <div className="relative">
                    <select
                      id="planner-budget"
                      value={form.budget}
                      onChange={(event) => updateForm('budget', event.target.value as BudgetLevel)}
                      className={`${fieldClassName} appearance-none pr-9`}
                    >
                      <option value="budget">Budget-friendly</option>
                      <option value="moderate">Comfortable</option>
                      <option value="premium">Premium</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>
                <div className="flex flex-col justify-end gap-3 sm:col-span-2 lg:col-span-3 lg:flex-row lg:items-end lg:justify-between">
                  <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
                    Your preferences are sent to the configured AI provider to create suggestions.
                    Verify opening hours, travel advisories, and bookings before you go.
                  </p>
                  <Button type="submit" className="w-full shrink-0 sm:w-auto" disabled={isGenerating}>
                    {isGenerating ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Creating your plan...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate itinerary
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {planError && (
                <div className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
                  {planError}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {activePlan && (
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <CardTitle>Your {activePlan.input.destination} itinerary</CardTitle>
                <CardDescription className="mt-1 flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" />
                  {formatDateRange(activePlan.input.startDate, activePlan.input.endDate)}
                </CardDescription>
              </div>
              <Button onClick={() => void handleSave()} disabled={isSaving || savedPlanId !== null}>
                {isSaving ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : savedPlanId ? (
                  <>
                    <Check className="h-4 w-4" />
                    Saved to My Trips
                  </>
                ) : (
                  'Save to My Trips'
                )}
              </Button>
            </div>
            <p className="max-w-3xl pt-2 text-sm leading-relaxed text-muted-foreground">
              {activePlan.itinerary.summary}
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {saveError && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive" role="alert">
                {saveError}
              </p>
            )}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {activePlan.itinerary.days.map((day, index) => (
                <article key={day.date} className="rounded-xl border border-border bg-cream-50 p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-sm font-bold text-charcoal-900">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gold-600">
                        {formatDate(day.date)}
                      </p>
                      <h3 className="mt-1 font-bold text-charcoal-900">{day.title}</h3>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-charcoal-700">
                    {day.activities.map((activity) => (
                      <li key={activity} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                        <span>{activity}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <section className="space-y-4" aria-labelledby="saved-itineraries-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="saved-itineraries-heading" className="text-xl font-bold tracking-tight text-charcoal-900">
              My saved itineraries
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Your plans are private to your account.</p>
          </div>
          {isLoadingTrips && (
            <span className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading saved plans
            </span>
          )}
        </div>

        {loadError && (
          <div className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between" role="alert">
            <span>{loadError}</span>
            <Button variant="outline" size="sm" onClick={() => void loadSavedTrips()}>
              Try again
            </Button>
          </div>
        )}

        {!isLoadingTrips && !loadError && savedTrips.length === 0 && !user?.isDemo && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center px-6 py-8 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-charcoal-800">
                <CalendarDays className="h-5 w-5" />
              </span>
              <p className="mt-3 font-semibold text-charcoal-900">No saved itineraries yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Generate a plan you love and save it here for your next adventure.
              </p>
            </CardContent>
          </Card>
        )}

        {savedTrips.length > 0 && (
          <div className="grid gap-4 lg:grid-cols-2">
            {savedTrips.map((trip) => (
              <Card key={trip.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <CardTitle className="text-base">{trip.destination}</CardTitle>
                      <CardDescription className="mt-1 flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDateRange(trip.startDate, trip.endDate)}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">{trip.days?.length ?? 'Trip'}{trip.days?.length ? ' days' : ''}</Badge>
                  </div>
                  {trip.summary && <p className="text-sm leading-relaxed text-muted-foreground">{trip.summary}</p>}
                </CardHeader>
                <CardContent>
                  {trip.days?.length ? <details className="group rounded-lg bg-cream-100 px-3 py-2">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-charcoal-800">
                      View day-by-day plan
                      <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-3 space-y-3 border-t border-border pt-3">
                      {trip.days.map((day, index) => (
                        <div key={day.date} className="text-sm">
                          <p className="font-semibold text-charcoal-900">
                            Day {index + 1}: {day.title}
                          </p>
                          <ul className="mt-1 list-inside list-disc space-y-1 text-muted-foreground">
                            {day.activities.map((activity) => <li key={activity}>{activity}</li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </details> : <p className="text-sm text-muted-foreground">Trip dates and destination saved.</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
