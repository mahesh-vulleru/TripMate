import { ArrowRight, Flame, MapPin, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { fetchDestinations } from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { getApiErrorMessage } from '@/lib/api';

export function PopularDestinationsSection() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    void fetchDestinations({ sort: 'popularity', page: 1, limit: 6 }, controller.signal)
      .then((response) => setDestinations(response.data.items))
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(reason, 'Unable to load popular destinations'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [retryNonce]);

  return (
    <section id="popular-destinations" className="scroll-mt-24 space-y-6" aria-labelledby="popular-destinations-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge><Sparkles className="mr-1 h-3.5 w-3.5" /> Traveler favorites</Badge>
          <h2 id="popular-destinations-title" className="text-2xl font-bold tracking-tight text-charcoal-900 sm:text-3xl">
            Popular Destinations
          </h2>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Find inspiration in the places travelers are talking about right now.
          </p>
        </div>
        <Link to="/explore" className="inline-flex items-center gap-2 self-start text-sm font-semibold text-charcoal-900 hover:underline sm:self-auto">
          Explore all destinations <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading popular destinations">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-card">
              <div className="h-52 bg-cream-200 sm:h-60" />
              <div className="space-y-3 p-5"><div className="h-5 w-2/3 rounded bg-cream-200" /><div className="h-4 w-1/2 rounded bg-cream-200" /><div className="h-12 rounded bg-cream-200" /></div>
            </div>
          ))}
          <span className="sr-only">Loading popular destinations</span>
        </div>
      ) : error ? (
        <Card><CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="font-semibold text-charcoal-900">Popular destinations are unavailable</p>
          <p role="alert" className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => setRetryNonce((value) => value + 1)}>Try again</Button>
        </CardContent></Card>
      ) : destinations.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <h3 className="font-semibold text-charcoal-900">New places are on the way</h3>
          <p className="mt-2 text-sm text-muted-foreground">There are no popular destinations to show right now.</p>
          <Link to="/explore" className="mt-4 inline-block"><Button variant="outline">Browse destinations</Button></Link>
        </CardContent></Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination, index) => {
            const isTrending = index < 3;
            return (
              <Card key={destination.id} className="group overflow-hidden transition-shadow hover:shadow-lg">
                <Link to={`/explore/${destination.slug}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Explore ${destination.name}`}>
                  <div className="relative h-52 overflow-hidden bg-cream-200 sm:h-60">
                    <img src={destination.imageUrl} alt={`${destination.name}, ${destination.country}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-transparent to-charcoal-900/10" />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      {destination.featured && <Badge className="border-none bg-cream-50 text-charcoal-900"><Sparkles className="mr-1 h-3 w-3" />Featured</Badge>}
                      {isTrending && <Badge className="border-none bg-gold-400 text-charcoal-900"><Flame className="mr-1 h-3 w-3" />Trending</Badge>}
                    </div>
                    <div className="absolute inset-x-4 bottom-4 text-cream-50">
                      <h3 className="text-2xl font-bold tracking-tight">{destination.name}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-cream-100"><MapPin className="h-4 w-4" />{destination.location}, {destination.country}</p>
                    </div>
                  </div>
                </Link>
                <CardContent className="space-y-4 p-5">
                  <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{destination.description}</p>
                  <Link to={`/explore/${destination.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-900 hover:underline">
                    Discover {destination.name} <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
