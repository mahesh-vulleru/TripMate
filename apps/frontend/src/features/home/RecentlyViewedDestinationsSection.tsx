import { Clock3, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/Card';
import { fetchDestination } from '@/features/explore/destinationApi';
import { getRecentlyViewedDestinationSlugs } from '@/features/explore/recentlyViewed';
import type { Destination } from '@/features/explore/types';

export function RecentlyViewedDestinationsSection() {
  const [slugs] = useState(getRecentlyViewedDestinationSlugs);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(slugs.length > 0);

  useEffect(() => {
    if (slugs.length === 0) return;
    const controller = new AbortController();
    void Promise.all(slugs.map((slug) => fetchDestination(slug, controller.signal).catch(() => null)))
      .then((items) => {
        if (!controller.signal.aborted) {
          setDestinations(items.filter((item): item is Destination => item !== null));
        }
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });
    return () => controller.abort();
  }, [slugs]);

  if (slugs.length === 0) return null;

  return (
    <section className="space-y-4" aria-labelledby="recently-viewed-heading">
      <div>
        <h2 id="recently-viewed-heading" className="flex items-center gap-2 text-xl font-bold tracking-tight text-charcoal-900">
          <Clock3 className="h-5 w-5 text-gold-600" />Recently viewed
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Pick up where your destination browsing left off.</p>
      </div>
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-3" role="status" aria-label="Loading recently viewed destinations">
          {slugs.map((slug) => <div key={slug} className="h-36 animate-pulse rounded-xl bg-cream-200" />)}
        </div>
      ) : destinations.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination) => (
            <Link key={destination.id} to={`/explore/${destination.slug}`} className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Card className="flex h-full overflow-hidden transition-shadow group-hover:shadow-md">
                <img src={destination.imageUrl} alt="" className="h-28 w-28 shrink-0 object-cover sm:h-32 sm:w-32" loading="lazy" />
                <CardContent className="flex min-w-0 flex-col justify-center gap-2 p-4">
                  <h3 className="truncate font-bold text-charcoal-900">{destination.name}</h3>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" />{destination.country}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
