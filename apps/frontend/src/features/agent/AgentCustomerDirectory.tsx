import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

interface AgentCustomer {
  id: string;
  name: string;
  tier: string;
  activeTrips: number;
}

function parseCustomers(value: unknown): AgentCustomer[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is AgentCustomer =>
      typeof item === 'object' &&
      item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'name' in item && typeof item.name === 'string' &&
      'tier' in item && typeof item.tier === 'string' &&
      'activeTrips' in item && typeof item.activeTrips === 'number'
  );
}

export function AgentCustomerDirectory({ customers: source }: { customers: unknown }) {
  const customers = useMemo(() => parseCustomers(source), [source]);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('All tiers');
  const tiers = useMemo(() => [...new Set(customers.map(({ tier }) => tier))], [customers]);
  const normalizedSearch = search.trim().toLowerCase();
  const visibleCustomers = customers.filter(({ name, tier }) => {
    const matchesSearch = !normalizedSearch || `${name} ${tier}`.toLowerCase().includes(normalizedSearch);
    return matchesSearch && (tierFilter === 'All tiers' || tier === tierFilter);
  });

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Customer directory</CardTitle>
          <CardDescription>Find demo clients and get a quick view of their active trips.</CardDescription>
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(12rem,1fr)_auto]">
          <label className="sr-only" htmlFor="agent-customer-search">Search customers</label>
          <input
            className="h-10 min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground"
            id="agent-customer-search"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or tier"
            type="search"
            value={search}
          />
          <label className="sr-only" htmlFor="agent-customer-tier">Filter customers by tier</label>
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            id="agent-customer-tier"
            onChange={(event) => setTierFilter(event.target.value)}
            value={tierFilter}
          >
            <option>All tiers</option>
            {tiers.map((tier) => <option key={tier}>{tier}</option>)}
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {visibleCustomers.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            {customers.length === 0 ? 'No customer records are available in this demo workspace.' : 'No customers match these filters.'}
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visibleCustomers.map(({ id, name, tier, activeTrips }) => (
              <li key={id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Customer tier</p>
                  </div>
                  <Badge variant={tier.toLowerCase() === 'vip' ? 'default' : 'secondary'}>{tier}</Badge>
                </div>
                <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{activeTrips}</span>{' '}
                  {activeTrips === 1 ? 'active trip' : 'active trips'}
                </p>
              </li>
            ))}
          </ul>
        )}
        <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
          Showing {visibleCustomers.length} of {customers.length} customers
        </p>
      </CardContent>
    </Card>
  );
}
