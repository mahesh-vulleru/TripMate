import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { PackageCard } from '@/features/packages/PackageCard';
import { fetchPackages } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { getApiErrorMessage } from '@/lib/api';

export function FeaturedPackagesSection() {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    void fetchPackages({ sort: 'featured', page: 1, limit: 3 }, controller.signal)
      .then((result) => setPackages(result.data.items))
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) setError(getApiErrorMessage(reason, 'Unable to load travel packages'));
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [retry]);

  return (
    <section id="featured-packages" className="scroll-mt-24 space-y-6" aria-labelledby="featured-packages-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="secondary">Ready-made journeys</Badge>
          <h2 id="featured-packages-heading" className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900 sm:text-3xl">Featured travel packages</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Compare real itineraries, included services, trip lengths, and prices.</p>
        </div>
        <Link to="/packages" className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-900 hover:underline">
          Browse all packages <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div role="status" aria-label="Loading featured packages" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-80 animate-pulse rounded-xl border border-border bg-cream-100" />)}
        </div>
      ) : error ? (
        <Card><CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <h3 className="font-semibold text-charcoal-900">Featured packages are unavailable</h3>
          <p role="alert" className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => setRetry((value) => value + 1)}>Try again</Button>
        </CardContent></Card>
      ) : packages.length === 0 ? (
        <Card><CardContent className="py-10 text-center">
          <h3 className="font-semibold text-charcoal-900">No packages are available yet</h3>
          <Link to="/packages" className="mt-4 inline-block"><Button variant="outline">Browse packages</Button></Link>
        </CardContent></Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((travelPackage) => <PackageCard key={travelPackage.id} travelPackage={travelPackage} />)}
        </div>
      )}
    </section>
  );
}
