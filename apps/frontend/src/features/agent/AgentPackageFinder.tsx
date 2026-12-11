import { RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PackageCard } from '@/features/packages/PackageCard';
import { fetchPackages } from '@/features/packages/packageApi';
import type { DestinationCategory } from '@/features/explore/types';
import type { PackageSort, TravelPackage } from '@/features/packages/types';
import { getApiErrorMessage } from '@/lib/api';

interface PackageSearch {
  search: string;
  category: DestinationCategory | '';
  maxPrice: string;
  sort: PackageSort;
}

const INITIAL_SEARCH: PackageSearch = { search: '', category: '', maxPrice: '', sort: 'featured' };
const CATEGORY_LABELS: Record<DestinationCategory, string> = {
  cultural: 'Cultural', coastal: 'Coastal', mountain: 'Mountain', city: 'City breaks', wellness: 'Wellness', adventure: 'Adventure',
};

export function AgentPackageFinder() {
  const [form, setForm] = useState<PackageSearch>(INITIAL_SEARCH);
  const [applied, setApplied] = useState<PackageSearch>(INITIAL_SEARCH);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<DestinationCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void fetchPackages({
      search: applied.search || undefined,
      category: applied.category || undefined,
      maxPrice: applied.maxPrice ? Number(applied.maxPrice) : undefined,
      sort: applied.sort,
      page: 1,
      limit: 6,
    }, controller.signal)
      .then((response) => {
        setPackages(response.data.items);
        setTotal(response.pagination.total);
        setCategories(response.data.filters.categories);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(cause, 'Could not load packages.'));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [applied, retry]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApplied({ ...form, search: form.search.trim() });
  };

  const clearFilters = () => {
    setForm(INITIAL_SEARCH);
    setApplied(INITIAL_SEARCH);
  };

  return <section className="space-y-5" aria-labelledby="agent-package-finder-heading">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><Badge variant="secondary"><SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />Client package finder</Badge><h2 id="agent-package-finder-heading" className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900">Find a package to recommend</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">Search the live TripMate catalog by destination, category, and maximum budget. Open a package to review its full itinerary.</p></div>
      <Badge variant="secondary">Live package catalog</Badge>
    </div>

    <Card><CardHeader><CardTitle className="text-base">Package filters</CardTitle></CardHeader><CardContent>
      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_11rem_11rem_12rem_auto_auto] xl:items-end">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Search<input type="search" aria-label="Search packages by destination or title" placeholder="e.g. Japan, Kyoto, beach" value={form.search} onChange={(event) => setForm((current) => ({ ...current, search: event.target.value }))} className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" /></label>
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Category<select aria-label="Filter packages by category" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as DestinationCategory | '' }))} className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"><option value="">All categories</option>{categories.map((category) => <option key={category} value={category}>{CATEGORY_LABELS[category]}</option>)}</select></label>
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Max price<input type="number" aria-label="Maximum package price" min="0" step="50" placeholder="Any budget" value={form.maxPrice} onChange={(event) => setForm((current) => ({ ...current, maxPrice: event.target.value }))} className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" /></label>
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground">Sort<select aria-label="Sort package matches" value={form.sort} onChange={(event) => setForm((current) => ({ ...current, sort: event.target.value as PackageSort }))} className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"><option value="featured">Featured first</option><option value="price-low">Lowest price</option><option value="price-high">Highest price</option><option value="duration">Shortest trip</option></select></label>
        <Button type="submit"><Search className="h-4 w-4" />Find packages</Button>
        <Button type="button" variant="outline" onClick={clearFilters}>Clear</Button>
      </form>
    </CardContent></Card>

    <div className="flex items-end justify-between gap-3"><div><h3 className="text-lg font-bold text-charcoal-900">Matching packages</h3><p className="mt-1 text-sm text-muted-foreground">{loading ? 'Searching the catalog…' : `${total} package${total === 1 ? '' : 's'} found`}</p></div></div>

    {loading ? <div role="status" aria-label="Loading package matches" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-xl border border-border bg-card" />)}</div>
      : error ? <Card><CardContent className="flex flex-col items-center gap-3 py-10 text-center"><p className="font-semibold text-charcoal-900">Package catalog unavailable</p><p role="alert" className="text-sm text-muted-foreground">{error}</p><Button variant="outline" onClick={() => setRetry((value) => value + 1)}><RefreshCw className="h-4 w-4" />Try again</Button></CardContent></Card>
        : packages.length === 0 ? <Card className="border-dashed"><CardContent className="py-10 text-center"><h3 className="font-semibold text-charcoal-900">No matching packages</h3><p className="mt-1 text-sm text-muted-foreground">Try a different destination, category, or budget.</p><Button variant="outline" className="mt-4" onClick={clearFilters}>Clear filters</Button></CardContent></Card>
          : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{packages.map((travelPackage) => <PackageCard key={travelPackage.id} travelPackage={travelPackage} />)}</div>}
  </section>;
}
