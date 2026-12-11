import { ArrowUpRight, LoaderCircle, RefreshCw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { CustomerSupportWorkspace } from '@/features/support/CustomerSupportWorkspace';
import { AITripPlanner } from '@/features/trips/AITripPlanner';
import { UpcomingTripsSection } from '@/features/trips/UpcomingTripsSection';
import { apiClient, getApiErrorMessage, type ApiSuccessResponse } from '@/lib/api';
import { type DemoRole, useAuthStore } from '@/store/authStore';

interface RoleDashboardPageProps { title: string; description: string; roleKey: DemoRole }
interface DemoDataPayload { role: DemoRole; readOnly: boolean; sampleData: Record<string, unknown> }
type DemoRecord = Record<string, unknown>;

const roleResources: Record<string, { title: string; description: string; links: Array<{ label: string; to: string }> }> = {
  hotel_partner: { title: 'Location research', description: 'Use the live destination and package catalog to review places travelers are planning around.', links: [{ label: 'Explore destinations', to: '/explore' }, { label: 'Browse packages', to: '/packages' }] },
  transport_partner: { title: 'Route research', description: 'Review destination guides and travel packages to understand the routes travelers are exploring.', links: [{ label: 'Explore destinations', to: '/explore' }, { label: 'Browse packages', to: '/packages' }] },
  travel_agent: { title: 'Package catalog', description: 'Explore live package details and destinations while preparing client recommendations.', links: [{ label: 'Browse packages', to: '/packages' }, { label: 'Explore destinations', to: '/explore' }] },
  customer_support: { title: 'Traveler reference', description: 'Open the current destination and package catalog to help answer product and trip-planning questions.', links: [{ label: 'Explore destinations', to: '/explore' }, { label: 'Browse packages', to: '/packages' }] },
  content_manager: { title: 'Published catalog preview', description: 'Review the live destination and package pages travelers can currently discover.', links: [{ label: 'Preview destinations', to: '/explore' }, { label: 'Preview packages', to: '/packages' }] },
};

const labelFor = (value: string) => value.replace(/([A-Z])/g, ' $1').replaceAll('_', ' ').trim();
const displayValue = (value: unknown) => value == null ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value);

export function RoleDashboardPage({ title, description, roleKey }: RoleDashboardPageProps) {
  const { user } = useAuthStore();
  const [sampleData, setSampleData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user?.isDemo) return;
    const controller = new AbortController();
    setLoading(true);
    setDemoError(null);
    apiClient.get<ApiSuccessResponse<DemoDataPayload>>(`/demo/${roleKey}`, { signal: controller.signal })
      .then((response) => setSampleData(response.data.data.sampleData))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setSampleData(null);
          setDemoError(getApiErrorMessage(cause, 'Could not load this demo workspace.'));
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [user?.isDemo, roleKey, retry]);

  const sections = useMemo(() => Object.entries(sampleData ?? {}).map(([key, value]) => {
    const records = Array.isArray(value) ? value.filter((item): item is DemoRecord => typeof item === 'object' && item !== null) : [];
    const filtered = records.filter((record) => JSON.stringify(record).toLowerCase().includes(search.trim().toLowerCase()));
    return { key, value, records, filtered };
  }), [sampleData, search]);
  const totalRecords = sections.reduce((total, section) => total + section.records.length, 0);

  return <div className="space-y-6">
    <Card><CardHeader><div className="flex items-center justify-between gap-2"><CardTitle>{title}</CardTitle>{user?.isDemo && <Badge>Read-Only Demo</Badge>}</div><CardDescription>{description}</CardDescription></CardHeader><CardContent className="text-sm text-muted-foreground">Signed in as <span className="font-semibold text-foreground">{user?.email}</span> (role: <span className="font-semibold text-foreground">{user?.role}</span>).</CardContent></Card>

    {roleKey === 'user' && <UpcomingTripsSection />}
    {roleKey === 'user' && <AITripPlanner />}

    {user?.isDemo && roleKey === 'customer_support' ? loading ? <Card><CardContent role="status" className="py-8 text-sm text-muted-foreground"><LoaderCircle className="mr-2 inline h-4 w-4 animate-spin" />Loading support sample data...</CardContent></Card>
      : demoError ? <Card><CardContent className="flex flex-col items-center gap-3 py-8 text-center"><p role="alert" className="text-sm text-destructive">{demoError}</p><Button variant="outline" onClick={() => setRetry((value) => value + 1)}><RefreshCw className="h-4 w-4" />Try again</Button></CardContent></Card>
        : sampleData ? <CustomerSupportWorkspace sampleData={sampleData} /> : null
      : user?.isDemo ? <>
        <section aria-label="Workspace summary" className="grid gap-4 sm:grid-cols-2"><Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Workspace sections</p><p className="mt-1 text-2xl font-bold">{sections.length}</p></CardContent></Card><Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Sample records</p><p className="mt-1 text-2xl font-bold">{totalRecords}</p></CardContent></Card></section>
        {demoError && <Card><CardContent className="flex flex-wrap items-center justify-between gap-3 py-5"><p role="alert" className="text-sm text-destructive">{demoError}</p><Button variant="outline" onClick={() => setRetry((value) => value + 1)}>Try again</Button></CardContent></Card>}
        {loading ? <Card><CardContent role="status" className="flex items-center gap-2 py-8 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" />Loading isolated sample data...</CardContent></Card> : sampleData && <>
          <div className="relative max-w-lg"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input type="search" aria-label="Search workspace records" placeholder="Search records, statuses, or names" value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>
          <div className="grid gap-5 xl:grid-cols-2">{sections.map(({ key, value, records, filtered }) => <Card key={key}><CardHeader><div className="flex items-start justify-between gap-3"><CardTitle className="text-base capitalize">{labelFor(key)}</CardTitle><Badge variant="secondary">{records.length} {records.length === 1 ? 'record' : 'records'}</Badge></div>{!Array.isArray(value) && <CardDescription>{Object.entries(value as Record<string, unknown>).map(([metric, amount]) => `${labelFor(metric)}: ${displayValue(amount)}`).join(' · ')}</CardDescription>}</CardHeader><CardContent>{!Array.isArray(value) ? <p className="text-sm text-muted-foreground">Summary provided by the read-only demo service.</p> : filtered.length ? <div className="space-y-3">{filtered.map((record, index) => <article key={String(record.id ?? index)} className="rounded-lg border border-border bg-cream-50 p-4"><dl className="grid gap-x-5 gap-y-2 sm:grid-cols-2">{Object.entries(record).filter(([field]) => field !== 'id').map(([field, item]) => <div key={field} className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{labelFor(field)}</dt><dd className="mt-0.5 break-words text-sm font-medium text-charcoal-900">{displayValue(item)}</dd></div>)}</dl></article>)}</div> : <p className="py-6 text-center text-sm text-muted-foreground">{records.length ? 'No records match your search.' : 'No records are available in this section.'}</p>}</CardContent></Card>)}</div>
        </>}
      </> : <>
        <Card><CardHeader><CardTitle>{roleResources[roleKey]?.title ?? 'Workspace resources'}</CardTitle><CardDescription>{roleResources[roleKey]?.description}</CardDescription></CardHeader><CardContent className="flex flex-wrap gap-3">{(roleResources[roleKey]?.links ?? []).map((link) => <Link key={link.to} to={link.to} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-charcoal-900 hover:bg-secondary">{link.label}<ArrowUpRight className="h-4 w-4" /></Link>)}</CardContent></Card>
        <Card className="border-dashed"><CardContent className="py-5 text-sm text-muted-foreground">Role-specific operational records are not connected to the current backend API. This workspace only shows real catalog information and does not invent bookings or management data.</CardContent></Card>
      </>}
  </div>;
}
