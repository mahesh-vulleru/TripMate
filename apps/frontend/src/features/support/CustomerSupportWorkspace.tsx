import { AlertCircle, CheckCircle2, MessageCircle, Search, ShieldAlert, Ticket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

type SampleRow = Record<string, unknown>;

interface TicketRecord {
  id: string;
  subject: string;
  priority: string;
  status: string;
}

const getRows = (data: Record<string, unknown>, key: string): SampleRow[] => {
  const value = data[key];
  return Array.isArray(value) ? value.filter((item): item is SampleRow => typeof item === 'object' && item !== null) : [];
};

const getTickets = (data: Record<string, unknown>): TicketRecord[] => getRows(data, 'supportTickets')
  .filter((item): item is SampleRow & TicketRecord => typeof item.id === 'string' && typeof item.subject === 'string' && typeof item.priority === 'string' && typeof item.status === 'string');

const labelFor = (field: string) => field.replace(/([A-Z])/g, ' $1').replaceAll('_', ' ').trim();
const displayValue = (value: unknown) => value == null ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value);

function SummaryCard({ label, value, icon: Icon, tone }: { label: string; value: number; icon: typeof Ticket; tone: string }) {
  return <Card><CardContent className="flex items-center justify-between p-4 sm:p-5"><div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-bold text-charcoal-900">{value}</p></div><span className={`rounded-xl p-3 ${tone}`}><Icon className="h-5 w-5" /></span></CardContent></Card>;
}

function SampleRecords({ title, rows, icon: Icon }: { title: string; rows: SampleRow[]; icon: typeof MessageCircle }) {
  return <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Icon className="h-4 w-4 text-gold-600" />{title}</CardTitle><CardDescription>{rows.length} read-only sample {rows.length === 1 ? 'record' : 'records'}</CardDescription></CardHeader><CardContent className="space-y-3">{rows.length ? rows.map((row, index) => <article key={String(row.id ?? index)} className="rounded-lg border border-border bg-cream-50 p-3"><dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">{Object.entries(row).filter(([key]) => key !== 'id').map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{labelFor(key)}</dt><dd className="mt-0.5 break-words text-sm font-medium text-charcoal-900">{displayValue(value)}</dd></div>)}</dl></article>) : <p className="py-4 text-center text-sm text-muted-foreground">No sample records available.</p>}</CardContent></Card>;
}

export function CustomerSupportWorkspace({ sampleData }: { sampleData: Record<string, unknown> }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const tickets = getTickets(sampleData);
  const conversations = getRows(sampleData, 'customerConversations');
  const refunds = getRows(sampleData, 'refundRequests');
  const complaints = getRows(sampleData, 'complaintRecords');

  const filteredTickets = useMemo(() => tickets.filter((ticket) => {
    const matchesSearch = `${ticket.id} ${ticket.subject} ${ticket.priority} ${ticket.status}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesStatus = status === 'all' || ticket.status.toLowerCase() === status;
    const matchesPriority = priority === 'all' || ticket.priority.toLowerCase() === priority;
    return matchesSearch && matchesStatus && matchesPriority;
  }), [tickets, search, status, priority]);
  const selectedTicket = filteredTickets.find((ticket) => ticket.id === selectedId) ?? filteredTickets[0];
  const openCount = tickets.filter((ticket) => ticket.status.toLowerCase() === 'open').length;
  const resolvedCount = tickets.filter((ticket) => ticket.status.toLowerCase() === 'resolved').length;
  const highPriorityCount = tickets.filter((ticket) => ticket.priority.toLowerCase() === 'high').length;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-600">Support queue</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-charcoal-900">Ticket overview</h2><p className="mt-1 text-sm text-muted-foreground">Search and review the sample support queue. Demo records are read-only.</p></div><Badge variant="secondary">Read-only sample data</Badge></div>

    <section aria-label="Ticket metrics" className="grid gap-3 sm:grid-cols-3"><SummaryCard label="Open tickets" value={openCount} icon={Ticket} tone="bg-amber-100 text-amber-800" /><SummaryCard label="Resolved tickets" value={resolvedCount} icon={CheckCircle2} tone="bg-emerald-100 text-emerald-800" /><SummaryCard label="High priority" value={highPriorityCount} icon={AlertCircle} tone="bg-rose-100 text-rose-800" /></section>

    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
      <Card><CardHeader><CardTitle className="text-base">Ticket queue</CardTitle><CardDescription>{filteredTickets.length} of {tickets.length} sample tickets</CardDescription></CardHeader><CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem_9rem]">
          <label className="relative"><span className="sr-only">Search support tickets</span><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input type="search" aria-label="Search support tickets" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subject or ticket ID" className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></label>
          <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Status<select aria-label="Filter tickets by status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"><option value="all">All statuses</option><option value="open">Open</option><option value="pending">Pending</option><option value="resolved">Resolved</option></select></label>
          <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Priority<select aria-label="Filter tickets by priority" value={priority} onChange={(event) => setPriority(event.target.value)} className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"><option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
        </div>
        {filteredTickets.length ? <div className="space-y-2">{filteredTickets.map((ticket) => <button key={ticket.id} type="button" aria-pressed={selectedTicket?.id === ticket.id} onClick={() => setSelectedId(ticket.id)} className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectedTicket?.id === ticket.id ? 'border-charcoal-900 bg-secondary/70' : 'border-border bg-card hover:bg-cream-50'}`}><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold text-muted-foreground">{ticket.id}</span><div className="flex gap-2"><Badge variant={ticket.priority.toLowerCase() === 'high' ? 'default' : 'secondary'}>{ticket.priority} priority</Badge><Badge variant={ticket.status.toLowerCase() === 'resolved' ? 'secondary' : 'default'}>{ticket.status}</Badge></div></div><span className="mt-2 block font-semibold text-charcoal-900">{ticket.subject}</span></button>)}</div> : <div className="rounded-lg border border-dashed border-border px-4 py-9 text-center"><p className="font-semibold text-charcoal-900">No tickets match these filters</p><p className="mt-1 text-sm text-muted-foreground">Adjust the search, status, or priority filters.</p><Button className="mt-3" variant="outline" size="sm" onClick={() => { setSearch(''); setStatus('all'); setPriority('all'); }}>Clear filters</Button></div>}
      </CardContent></Card>

      <Card><CardHeader><CardTitle className="text-base">Ticket details</CardTitle><CardDescription>Selected sample record</CardDescription></CardHeader><CardContent>{selectedTicket ? <div className="space-y-4"><div className="rounded-lg bg-cream-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{selectedTicket.id}</p><h3 className="mt-2 text-lg font-bold text-charcoal-900">{selectedTicket.subject}</h3></div><dl className="grid grid-cols-2 gap-3"><div className="rounded-lg border border-border p-3"><dt className="text-xs text-muted-foreground">Priority</dt><dd className="mt-1 font-semibold text-charcoal-900">{selectedTicket.priority}</dd></div><div className="rounded-lg border border-border p-3"><dt className="text-xs text-muted-foreground">Status</dt><dd className="mt-1 font-semibold text-charcoal-900">{selectedTicket.status}</dd></div></dl><p className="rounded-lg border border-dashed border-border p-3 text-xs leading-5 text-muted-foreground"><ShieldAlert className="mr-1 inline h-3.5 w-3.5" />This demo ticket is for review only. Replies and status changes are unavailable in read-only demo mode.</p></div> : <p className="py-8 text-center text-sm text-muted-foreground">Select a ticket to review its details.</p>}</CardContent></Card>
    </div>

    <div className="grid gap-5 xl:grid-cols-3"><SampleRecords title="Customer conversations" rows={conversations} icon={MessageCircle} /><SampleRecords title="Refund requests" rows={refunds} icon={AlertCircle} /><SampleRecords title="Complaint records" rows={complaints} icon={ShieldAlert} /></div>
  </div>;
}
