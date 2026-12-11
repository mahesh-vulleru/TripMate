import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { Activity, ArrowUpRight, CalendarDays, CheckCircle2, CircleDollarSign, Compass, Copy, Download, MapPin, RefreshCw, TrendingUp, UserRoundCheck, UserRoundX, Users, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { apiClient, getApiErrorMessage, type ApiSuccessResponse } from '@/lib/api';

interface Overview {
  users: { total: number; active: number; recent: Array<{ _id: string; name: string; email?: string | null; role: string; isActive?: boolean | null; createdAt?: string | null }> };
  bookings: number | null;
  revenue: number | null;
  activeTrips: number | null;
  pendingBookings: number | null;
  completedBookings: number | null;
  popularDestinations: Array<{ name: string; bookings: number }> | null;
  bookingTrend: Array<{ label: string; value: number }> | null;
  revenueTrend: Array<{ label: string; value: number }> | null;
}

const metrics = [
  { label: 'Total users', key: 'users', icon: Users, style: 'bg-amber-100 text-amber-800' },
  { label: 'Active users', key: 'activeUsers', icon: UserRoundCheck, style: 'bg-emerald-100 text-emerald-800' },
  { label: 'Inactive users', key: 'inactiveUsers', icon: UserRoundX, style: 'bg-rose-100 text-rose-800' },
  { label: 'User growth', key: 'userGrowth', icon: TrendingUp, style: 'bg-cream-200 text-charcoal-700' },
  { label: 'Total bookings', key: 'bookings', icon: CalendarDays, style: 'bg-blue-100 text-blue-800' },
  { label: 'Revenue', key: 'revenue', icon: CircleDollarSign, style: 'bg-emerald-100 text-emerald-800' },
  { label: 'Active trips', key: 'activeTrips', icon: Compass, style: 'bg-violet-100 text-violet-800' },
  { label: 'Pending bookings', key: 'pendingBookings', icon: Activity, style: 'bg-orange-100 text-orange-800' },
  { label: 'Completed bookings', key: 'completedBookings', icon: CheckCircle2, style: 'bg-teal-100 text-teal-800' },
] as const;

const modules = [
  { label: 'Hotel partners', to: '/partner/hotel', icon: Compass },
  { label: 'Transport', to: '/partner/transport', icon: WalletCards },
  { label: 'Travel agents', to: '/agent', icon: Users },
  { label: 'Customer support', to: '/support', icon: Activity },
  { label: 'Content', to: '/content', icon: MapPin },
];

function EmptyPanel({ children }: { children: string }) {
  return <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-border bg-cream-100/60 px-6 text-center text-sm text-muted-foreground">{children}</div>;
}

function formatRegistrationDate(value?: string | null) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();
}

export function AdminOverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<{ userId: string; success: boolean } | null>(null);
  const requestInFlight = useRef(false);
  const copyFeedbackTimer = useRef<number | undefined>(undefined);

  const loadOverview = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<ApiSuccessResponse<Overview>>('/admin/overview');
      setData(response.data.data);
    } catch (cause: unknown) {
      setError(getApiErrorMessage(cause, 'Could not load the overview.'));
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadOverview(); }, [loadOverview]);

  useEffect(() => () => window.clearTimeout(copyFeedbackTimer.current), []);

  const copyEmail = async (event: MouseEvent<HTMLButtonElement>, person: Overview['users']['recent'][number]) => {
    event.preventDefault();
    event.stopPropagation();
    if (!person.email) return;

    try {
      await navigator.clipboard.writeText(person.email);
      setCopyFeedback({ userId: person._id, success: true });
    } catch {
      setCopyFeedback({ userId: person._id, success: false });
    }
    window.clearTimeout(copyFeedbackTimer.current);
    copyFeedbackTimer.current = window.setTimeout(() => setCopyFeedback(null), 2500);
  };

  const exportRegistrations = () => {
    setExportError(null);
    try {
      const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
      const rows = [
        ['Name', 'Email', 'Account Status', 'Registration Date'],
        ...usersRecent.map((person) => [
          person.name ?? '',
          person.email ?? '',
          person.isActive === true ? 'Active' : person.isActive === false ? 'Inactive' : '',
          person.createdAt ? formatRegistrationDate(person.createdAt) : '',
        ]),
      ];
      const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `tripmate-recent-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setExportError('Could not export registrations. Please try again.');
    }
  };

  const usersRecent = data?.users.recent ?? [];
  const valueFor = (key: typeof metrics[number]['key']) => key === 'users'
    ? data?.users.total
    : key === 'activeUsers'
      ? data?.users.active ?? 0
      : key === 'inactiveUsers'
        ? data?.users.total != null && data.users.active != null
          ? Math.max(data.users.total - data.users.active, 0)
          : 0
        : key === 'userGrowth'
          ? null
          : data?.[key];

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Platform snapshot</p>
          <h1 className="text-3xl font-bold tracking-tight text-charcoal-900 sm:text-4xl">Admin overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">A clear view of your TripMate community and operations.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge>Live data</Badge>
          <Button
            variant="outline"
            onClick={() => void loadOverview()}
            disabled={loading}
            aria-label="Refresh admin overview"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}

      <section aria-label="Platform metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(({ label, key, icon: Icon, style }) => {
          const value = valueFor(key);
          return <Card key={key} className="overflow-hidden"><CardContent className="flex items-center justify-between p-5">
            <div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-bold">{loading ? <span className="inline-block h-8 w-16 animate-pulse rounded bg-cream-200" /> : value == null ? '—' : key === 'revenue' ? `$${value.toLocaleString()}` : value.toLocaleString()}</p>{value == null && !loading && <p className="mt-1 text-xs text-muted-foreground">{key === 'userGrowth' ? 'Historical registration comparison unavailable' : 'No connected data source'}</p>}</div>
            <span className={`rounded-xl p-3 ${style}`}><Icon className="h-5 w-5" /></span>
          </CardContent></Card>;
        })}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        {[
          { title: 'Bookings over time', data: data?.bookingTrend },
          { title: 'Revenue over time', data: data?.revenueTrend },
        ].map((chart) => <Card key={chart.title}><CardHeader><CardTitle>{chart.title}</CardTitle></CardHeader><CardContent>{loading ? <div className="h-40 animate-pulse rounded-xl bg-cream-100" /> : chart.data?.length ? <div className="flex h-40 items-end gap-3 border-b border-border px-2">{chart.data.map((point) => <div key={point.label} className="flex flex-1 flex-col items-center gap-2"><div className="w-full rounded-t-md bg-primary" style={{ height: `${Math.max(8, point.value)}%` }} /><span className="text-xs text-muted-foreground">{point.label}</span></div>)}</div> : <EmptyPanel>Chart data will appear when booking and payment records are available.</EmptyPanel>}</CardContent></Card>)}
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader className="flex-row items-center justify-between"><CardTitle>Recent bookings</CardTitle><span className="text-xs text-muted-foreground">Latest activity</span></CardHeader><CardContent><EmptyPanel>{loading ? 'Loading recent bookings…' : 'No booking records are connected yet.'}</EmptyPanel></CardContent></Card>
        <Card><CardHeader><CardTitle>Popular destinations</CardTitle></CardHeader><CardContent>{loading ? <div className="h-40 animate-pulse rounded-xl bg-cream-100" /> : data?.popularDestinations?.length ? <div className="space-y-3">{data.popularDestinations.map((place) => <div key={place.name} className="flex justify-between rounded-lg bg-cream-100 p-3 text-sm"><span>{place.name}</span><span className="font-semibold">{place.bookings}</span></div>)}</div> : <EmptyPanel>Destination insights will appear when trip records are available.</EmptyPanel>}</CardContent></Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2"><CardHeader className="flex-row flex-wrap items-center justify-between gap-3"><CardTitle>Recent registrations</CardTitle><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-cream-200 px-3 py-1 text-xs font-medium">{data?.users.total ?? '—'} total</span><Link to="/admin/users" aria-label="View all users" className="whitespace-nowrap text-sm font-semibold text-gold-600 hover:text-charcoal-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">View All Users</Link><Button type="button" variant="outline" size="sm" disabled={loading || usersRecent.length === 0} onClick={exportRegistrations}><Download className="h-4 w-4" aria-hidden="true" />Export CSV</Button></div></CardHeader><CardContent><p className="mb-3 text-xs text-muted-foreground">Showing {usersRecent.length} recent registrations</p>{exportError && <p role="alert" className="mb-3 text-sm text-rose-700">{exportError}</p>}{loading ? <div className="space-y-3">{[1, 2, 3].map((n) => <div key={n} className="h-12 animate-pulse rounded-lg bg-cream-100" />)}</div> : usersRecent.length ? <div className="divide-y divide-border">{usersRecent.map((person) => <div key={person._id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><div><p className="text-sm font-semibold">{person.name}</p><div className="flex min-h-6 flex-wrap items-center gap-1"><p className="text-xs text-muted-foreground">{person.email || 'Email unavailable'}</p><Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" aria-label={`Copy ${person.name}'s email address`} title={person.email ? 'Copy email address' : 'Email address unavailable'} disabled={!person.email} onClick={(event) => void copyEmail(event, person)}><Copy className="h-3.5 w-3.5" aria-hidden="true" /></Button>{copyFeedback?.userId === person._id && <span role={copyFeedback.success ? 'status' : 'alert'} className={`text-xs ${copyFeedback.success ? 'text-emerald-700' : 'text-rose-700'}`}>{copyFeedback.success ? 'Email copied' : 'Could not copy email'}</span>}</div></div><div className="flex flex-wrap items-center justify-end gap-2"><Badge variant="secondary">{person.role.replaceAll('_', ' ')}</Badge><Badge className={person.isActive === true ? 'bg-emerald-100 text-emerald-800' : person.isActive === false ? 'bg-rose-100 text-rose-800' : 'bg-cream-200 text-charcoal-700'}>{person.isActive === true ? 'Active' : person.isActive === false ? 'Inactive' : 'Status unavailable'}</Badge><p className="w-full text-right text-xs text-muted-foreground">{formatRegistrationDate(person.createdAt)}</p></div></div>)}</div> : <EmptyPanel>No registrations found.</EmptyPanel>}</CardContent></Card>
        <Card><CardHeader><CardTitle>Quick links</CardTitle></CardHeader><CardContent className="space-y-2">{modules.map(({ label, to, icon: Icon }) => <Link key={to} to={to} className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors hover:bg-cream-100"><span className="flex items-center gap-3"><Icon className="h-4 w-4 text-gold-600" />{label}</span><ArrowUpRight className="h-4 w-4 text-muted-foreground" /></Link>)}</CardContent></Card>
      </section>
    </div>
  );
}
