import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, LoaderCircle, MapPin, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { apiClient, getApiErrorMessage, type ApiSuccessResponse } from '@/lib/api';

interface CalendarTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'completed';
}

interface CalendarOverview {
  trips: CalendarTrip[];
  readOnly: boolean;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dateKey = (year: number, month: number, day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const formatDate = (value: string) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00.000Z`));

export function TravelerCalendarPage() {
  const [trips, setTrips] = useState<CalendarTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  });

  const loadTrips = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<ApiSuccessResponse<CalendarOverview>>('/trips/overview', { signal });
      setTrips(response.data.data.trips);
    } catch (cause) {
      if (!signal.aborted) setError(getApiErrorMessage(cause, 'Could not load your trip calendar.'));
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadTrips(controller.signal);
    return () => controller.abort();
  }, [loadTrips, retry]);

  const cells = useMemo(() => {
    const startOffset = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return Array.from({ length: startOffset + daysInMonth }, (_, index) => {
      if (index < startOffset) return null;
      const day = index - startOffset + 1;
      const key = dateKey(month.getFullYear(), month.getMonth(), day);
      const dayTrips = trips.filter((trip) => key >= trip.startDate && key <= trip.endDate);
      return { day, key, dayTrips };
    });
  }, [month, trips]);

  const selectedTrips = trips.filter((trip) => selectedDate >= trip.startDate && selectedDate <= trip.endDate);
  const monthLabel = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(month);
  const today = new Date();
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const shiftMonth = (delta: number) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(dateKey(today.getFullYear(), today.getMonth(), today.getDate()));
  };

  return <div className="mx-auto max-w-7xl space-y-6">
    <header>
      <Link to="/dashboard" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-charcoal-900"><ArrowLeft className="h-4 w-4" />Traveler overview</Link>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Your travel schedule</p><h1 className="text-3xl font-extrabold tracking-tight text-charcoal-900">Trip Calendar</h1><p className="mt-2 text-sm text-muted-foreground">See your saved trip dates at a glance.</p></div><Badge variant="secondary">{trips.length} {trips.length === 1 ? 'trip' : 'trips'}</Badge></div>
    </header>

    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><span>{error}</span><Button variant="outline" onClick={() => setRetry((value) => value + 1)}><RefreshCw className="h-4 w-4" />Try again</Button></div>}

    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3"><div><CardTitle aria-live="polite" aria-atomic="true">{monthLabel}</CardTitle><p className="mt-1 text-sm text-muted-foreground">Select a highlighted day to see trips in progress.</p></div><div className="flex gap-1"><Button variant="outline" size="sm" onClick={goToToday}>Today</Button><Button aria-label="Previous month" variant="outline" size="sm" onClick={() => shiftMonth(-1)}><ChevronLeft className="h-4 w-4" /></Button><Button aria-label="Next month" variant="outline" size="sm" onClick={() => shiftMonth(1)}><ChevronRight className="h-4 w-4" /></Button></div></CardHeader>
        <CardContent>
          {loading ? <div role="status" aria-label="Loading trip calendar" className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" />Loading your trips…</div> : !error && <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {WEEKDAYS.map((day) => <div key={day} className="py-2 text-center text-xs font-semibold text-muted-foreground">{day}</div>)}
            {cells.map((cell, index) => cell ? <button key={cell.key} type="button" aria-label={`${monthLabel} ${cell.day}${cell.dayTrips.length ? `, ${cell.dayTrips.length} ${cell.dayTrips.length === 1 ? 'trip' : 'trips'}` : ''}`} aria-current={cell.key === todayKey ? 'date' : undefined} aria-pressed={selectedDate === cell.key} onClick={() => setSelectedDate(cell.key)} className={`flex min-h-16 flex-col items-center rounded-lg border p-1.5 text-sm transition-colors sm:min-h-20 sm:p-2 ${selectedDate === cell.key ? 'border-charcoal-900 bg-charcoal-900 text-cream-50' : cell.dayTrips.length ? 'border-gold-500/60 bg-primary/15 text-charcoal-900 hover:bg-primary/25' : 'border-transparent hover:border-border hover:bg-cream-100'}`}><span className="font-semibold">{cell.day}</span>{cell.dayTrips.length > 0 && <span className={`mt-1 rounded-full px-1.5 text-[10px] font-bold ${selectedDate === cell.key ? 'bg-cream-50 text-charcoal-900' : 'bg-gold-400 text-charcoal-900'}`}>{cell.dayTrips.length} trip{cell.dayTrips.length === 1 ? '' : 's'}</span>}</button> : <div key={`blank-${index}`} aria-hidden="true" className="min-h-16 sm:min-h-20" />)}
          </div>}
          {!loading && !error && trips.length === 0 && <p className="mt-4 text-center text-sm text-muted-foreground">No trips yet. <Link to="/dashboard" className="font-semibold text-charcoal-900 underline">Plan one from your overview.</Link></p>}
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-gold-600" />{formatDate(selectedDate)}</CardTitle></CardHeader><CardContent className="space-y-3">{loading ? <div className="h-20 animate-pulse rounded-lg bg-cream-100" /> : selectedTrips.length ? selectedTrips.map((trip) => <article key={trip.id} className="rounded-lg border border-border bg-cream-50 p-4"><div className="flex items-start justify-between gap-2"><h2 className="font-semibold text-charcoal-900">{trip.title}</h2><Badge variant={trip.status === 'upcoming' ? 'default' : 'secondary'}>{trip.status}</Badge></div><p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{trip.destination}</p><p className="mt-2 text-xs text-muted-foreground">{formatDate(trip.startDate)} – {formatDate(trip.endDate)}</p></article>) : <p className="py-4 text-sm text-muted-foreground">No trip scheduled for this day. Select a highlighted day to see your plans.</p>}</CardContent></Card>
    </div>
  </div>;
}
