import { AlertCircle, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PackageCard } from '@/features/packages/PackageCard';
import { fetchPackage, fetchPackages } from '@/features/packages/packageApi';
import { getSavedPackageSlugs, subscribeToSavedPackages } from '@/features/packages/savedPackages';
import type { DestinationCategory } from '@/features/explore/types';
import type { PackageSort, TravelPackage } from '@/features/packages/types';
import { getApiErrorMessage } from '@/lib/api';

const categories = [
  ['all', 'All packages'], ['cultural', 'Cultural'], ['coastal', 'Coastal'],
  ['mountain', 'Mountain'], ['city', 'City breaks'], ['wellness', 'Wellness'], ['adventure', 'Adventure'],
] as const;

export function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') ?? '';
  const category = (searchParams.get('category') as DestinationCategory | null) ?? '';
  const sort = (searchParams.get('sort') as PackageSort | null) ?? 'featured';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [showSaved, setShowSaved] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState<string[]>(getSavedPackageSlugs);
  const [savedPackages, setSavedPackages] = useState<TravelPackage[]>([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError] = useState<string | null>(null);

  useEffect(() => subscribeToSavedPackages(() => setSavedSlugs(getSavedPackageSlugs())), []);

  useEffect(() => {
    if (!showSaved) return;
    const controller = new AbortController();
    setSavedLoading(true);
    setSavedError(null);
    if (savedSlugs.length === 0) {
      setSavedPackages([]);
      setSavedLoading(false);
      return () => controller.abort();
    }
    void Promise.all(savedSlugs.map((slug) => fetchPackage(slug, controller.signal)))
      .then(setSavedPackages)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setSavedError(getApiErrorMessage(reason, 'Unable to load saved packages'));
      })
      .finally(() => { if (!controller.signal.aborted) setSavedLoading(false); });
    return () => controller.abort();
  }, [showSaved, savedSlugs]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    void fetchPackages({ search: search || undefined, category: category || undefined, minPrice: minPrice ? Number(minPrice) : undefined, maxPrice: maxPrice ? Number(maxPrice) : undefined, sort, page: 1, limit: 24 }, controller.signal)
      .then((result) => { setPackages(result.data.items); setTotal(result.pagination.total); })
      .catch((reason: unknown) => { if (!controller.signal.aborted) setError(getApiErrorMessage(reason, 'Unable to load travel packages')); })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [search, category, minPrice, maxPrice, sort, retry]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value && !(key === 'sort' && value === 'featured')) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <section className="relative overflow-hidden rounded-2xl bg-charcoal-900 px-6 py-10 text-cream-50 sm:px-10 sm:py-14 lg:px-14">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative max-w-3xl space-y-4">
          <Badge className="border-gold-400/40 bg-gold-400/10 text-gold-400">Curated journeys</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Travel packages, thoughtfully planned</h1>
          <p className="max-w-2xl text-base leading-7 text-cream-200 sm:text-lg">Compare carefully put-together itineraries, see what’s included, and find a trip that fits your pace.</p>
        </div>
      </section>

      <section className="mt-8 space-y-4" aria-labelledby="travel-categories-heading">
        <div>
          <h2 id="travel-categories-heading" className="text-xl font-bold text-charcoal-900">Travel Categories</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose the kind of journey you want to explore.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map(([value, label]) => {
            const active = category === value || (!category && value === 'all');
            return (
              <button
                key={value}
                type="button"
                onClick={() => updateParam('category', value === 'all' ? '' : value)}
                aria-pressed={active}
                className={`min-h-14 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'border-charcoal-900 bg-charcoal-900 text-cream-50' : 'border-border bg-card text-charcoal-900 hover:border-gold-500 hover:bg-secondary'}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-9 space-y-6" aria-labelledby="package-results-heading">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Package list">
          <Button type="button" variant={showSaved ? 'outline' : 'default'} aria-pressed={!showSaved} onClick={() => setShowSaved(false)}>All packages</Button>
          <Button type="button" variant={showSaved ? 'default' : 'outline'} aria-pressed={showSaved} onClick={() => setShowSaved(true)}>Saved packages ({savedSlugs.length})</Button>
        </div>
        <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="relative block"><span className="sr-only">Search packages or destinations</span><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9 pr-10" placeholder="Search packages or destinations" value={search} onChange={(event) => updateParam('q', event.target.value)} />{search && <button type="button" aria-label="Clear package search" onClick={() => updateParam('q', '')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden="true" className="h-4 w-4" /></button>}</label>
          <label><span className="sr-only">Package category</span><select aria-label="Package category" value={category} onChange={(event) => updateParam('category', event.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm sm:min-w-44"><option value="">All categories</option>{categories.slice(1).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label><span className="sr-only">Minimum price</span><Input aria-label="Minimum price" type="number" min="0" placeholder="Min price" value={minPrice} onChange={(event) => updateParam('minPrice', event.target.value)} /></label>
          <label><span className="sr-only">Maximum price</span><Input aria-label="Maximum price" type="number" min="0" placeholder="Max price" value={maxPrice} onChange={(event) => updateParam('maxPrice', event.target.value)} /></label>
          <label><span className="sr-only">Sort packages</span><select aria-label="Sort packages" value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm sm:min-w-44"><option value="featured">Featured first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="duration">Shortest duration</option></select></label>
          <div className="flex gap-2 overflow-x-auto pb-1 sm:col-span-2 lg:col-span-3" aria-label="Filter by category">
            {categories.map(([value, label]) => <button key={value} type="button" onClick={() => updateParam('category', value === 'all' ? '' : value)} aria-pressed={category === value || (!category && value === 'all')} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${category === value || (!category && value === 'all') ? 'border-charcoal-900 bg-charcoal-900 text-cream-50' : 'border-border bg-card text-charcoal-900 hover:bg-secondary'}`}>{label}</button>)}
          </div>
        </div>

        <div className="flex items-end justify-between gap-4"><div><h2 id="package-results-heading" className="text-2xl font-bold text-charcoal-900">Find your next journey</h2><p aria-live="polite" aria-atomic="true" className="mt-1 text-sm text-muted-foreground">{isLoading ? 'Loading packages…' : `${total} package${total === 1 ? '' : 's'} available`}</p></div>{(search || category || minPrice || maxPrice || sort !== 'featured') && <Button variant="ghost" size="sm" onClick={() => setSearchParams({}, { replace: true })}>Clear filters</Button>}</div>

        {showSaved ? savedLoading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading saved packages">{Array.from({ length: 2 }, (_, index) => <div key={index} className="animate-pulse rounded-xl border border-border bg-card p-6"><div className="h-5 w-2/3 rounded bg-cream-200" /></div>)}</div>
          : savedError ? <Card><CardContent className="py-12 text-center"><p role="alert" className="text-sm text-destructive">{savedError}</p><Button className="mt-3" variant="outline" onClick={() => setSavedSlugs([...savedSlugs])}>Try again</Button></CardContent></Card>
            : savedPackages.length === 0 ? <Card><CardContent className="py-12 text-center"><h3 className="text-lg font-bold text-charcoal-900">No saved packages yet</h3><p className="mt-2 text-sm text-muted-foreground">Save a package to keep it handy for later.</p><Button className="mt-4" variant="outline" onClick={() => setShowSaved(false)}>Browse all packages</Button></CardContent></Card>
              : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{savedPackages.map((travelPackage) => <PackageCard key={travelPackage.id} travelPackage={travelPackage} />)}</div>
          : isLoading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading travel packages">{Array.from({ length: 3 }, (_, index) => <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-card"><div className="h-56 bg-cream-200" /><div className="space-y-3 p-5"><div className="h-5 w-2/3 rounded bg-cream-200" /><div className="h-4 w-full rounded bg-cream-200" /></div></div>)}</div>
          : error ? <Card><CardContent className="flex flex-col items-center gap-3 py-14 text-center"><AlertCircle className="h-8 w-8 text-destructive" /><h3 className="font-semibold text-charcoal-900">We could not load travel packages</h3><p role="alert" className="text-sm text-muted-foreground">{error}</p><Button variant="outline" onClick={() => setRetry((value) => value + 1)}>Try again</Button></CardContent></Card>
            : packages.length === 0 ? <Card><CardContent className="py-14 text-center"><h3 className="text-lg font-bold text-charcoal-900">No packages match those filters</h3><p className="mt-2 text-sm text-muted-foreground">Try another category or search term.</p><Button className="mt-4" variant="outline" onClick={() => setSearchParams({}, { replace: true })}>Clear filters</Button></CardContent></Card>
              : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{packages.map((travelPackage) => <PackageCard key={travelPackage.id} travelPackage={travelPackage} />)}</div>}
      </section>
      <p className="mt-8 text-center text-sm text-muted-foreground">Want to explore independently? <Link to="/explore" className="font-semibold text-charcoal-900 underline">Browse destinations</Link></p>
    </div>
  );
}
