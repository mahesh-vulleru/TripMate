import { AlertCircle, Compass, Loader2 } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DestinationCard } from '@/features/explore/DestinationCard';
import {
  fetchDestinations,
  fetchWishlist,
  removeSavedDestination,
  saveDestination,
} from '@/features/explore/destinationApi';
import {
  DestinationFilters,
  type DestinationFilterValues,
} from '@/features/explore/DestinationFilters';
import type {
  Destination,
  DestinationBudget,
  DestinationCategory,
  DestinationPagination,
  DestinationSort,
  DestinationType,
} from '@/features/explore/types';
import { getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

function readFilters(params: URLSearchParams): DestinationFilterValues {
  return {
    search: params.get('q') ?? '',
    country: params.get('country') ?? '',
    location: params.get('location') ?? '',
    featured: (params.get('featured') as 'true' | 'false' | null) ?? '',
    category: (params.get('category') as DestinationCategory | null) ?? '',
    budget: (params.get('budget') as DestinationBudget | null) ?? '',
    type: (params.get('type') as DestinationType | null) ?? '',
    sort: (params.get('sort') as DestinationSort | null) ?? 'popularity',
  };
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => readFilters(searchParams), [searchParams]);
  const deferredSearch = useDeferredValue(filters.search);
  const user = useAuthStore((state) => state.user);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [pagination, setPagination] = useState<DestinationPagination | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);
  const [wishlistError, setWishlistError] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }

    let active = true;
    void fetchWishlist()
      .then((ids) => {
        if (active) setSavedIds(new Set(ids));
      })
      .catch((err) => {
        if (active) setWishlistError(getApiErrorMessage(err, 'Unable to load saved destinations'));
      });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);
    if (page === 1) setIsLoading(true);
    else setIsLoadingMore(true);

    void fetchDestinations(
      {
        search: deferredSearch || undefined,
        country: filters.country || undefined,
        location: filters.location || undefined,
        featured: filters.featured || undefined,
        category: filters.category || undefined,
        budget: filters.budget || undefined,
        type: filters.type || undefined,
        sort: filters.sort,
        page,
        limit: 6,
      },
      controller.signal
    )
      .then((response) => {
        setDestinations((current) =>
          page === 1 ? response.data.items : [...current, ...response.data.items]
        );
        setCountries(response.data.filters.countries);
        setLocations(response.data.filters.locations ?? []);
        setPagination(response.pagination);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(getApiErrorMessage(err, 'Unable to load destinations'));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      });

    return () => controller.abort();
  }, [
    deferredSearch,
    filters.budget,
    filters.category,
    filters.country,
    filters.featured,
    filters.location,
    filters.sort,
    filters.type,
    page,
    retryNonce,
  ]);

  const updateFilter = (key: keyof DestinationFilterValues, value: string) => {
    const next = new URLSearchParams(searchParams);
    const paramKey = key === 'search' ? 'q' : key;
    if (value && !(key === 'sort' && value === 'popularity')) next.set(paramKey, value);
    else next.delete(paramKey);
    setSearchParams(next, { replace: true });
    setPage(1);
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
    setPage(1);
  };

  const toggleSaved = async (destination: Destination) => {
    if (!user) {
      setWishlistError('Sign in to save destinations to your wishlist.');
      return;
    }

    const wasSaved = savedIds.has(destination.id);
    setSavingId(destination.id);
    setWishlistError(null);
    try {
      const ids = wasSaved
        ? await removeSavedDestination(destination.id)
        : await saveDestination(destination.id);
      setSavedIds(new Set(ids));
    } catch (err) {
      setWishlistError(getApiErrorMessage(err, 'Unable to update your saved destinations'));
    } finally {
      setSavingId(null);
    }
  };

  const hasFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'sort') return value !== 'popularity';
    return Boolean(value);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <section className="relative overflow-hidden rounded-2xl bg-charcoal-900 px-6 py-12 text-cream-50 sm:px-10 lg:px-14">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-500/20 blur-3xl" />
        <div className="relative max-w-3xl space-y-5">
          <Badge className="border-gold-400/40 bg-gold-400/10 text-gold-400">Curated worldwide</Badge>
          <div className="flex items-center gap-3">
            <Compass className="h-9 w-9 text-gold-400" />
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Explore Destinations
            </h1>
          </div>
          <p className="max-w-2xl text-base leading-7 text-cream-200 sm:text-lg">
            Discover places worth planning around, with thoughtful details, transparent budgets, and
            honest traveler ratings.
          </p>
        </div>
      </section>

      <section className="mt-8 space-y-6">
        <DestinationFilters
          values={filters}
          countries={countries}
          locations={locations}
          onChange={updateFilter}
          onReset={resetFilters}
        />

        {wishlistError && (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {wishlistError}
          </div>
        )}

        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-charcoal-900">Find your next favorite place</h2>
            <p role="status" aria-atomic="true" className="mt-1 text-sm text-muted-foreground">
              {pagination
                ? `${pagination.total} destination${pagination.total === 1 ? '' : 's'} found`
                : 'Searching the collection...'}
            </p>
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear all
            </Button>
          )}
        </div>

        {isLoading && page === 1 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading destinations">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="animate-pulse overflow-hidden rounded-xl border border-border bg-card">
                <div className="h-56 bg-cream-200" />
                <div className="space-y-3 p-5">
                  <div className="h-6 w-2/3 rounded bg-cream-200" />
                  <div className="h-4 w-1/2 rounded bg-cream-200" />
                  <div className="h-16 rounded bg-cream-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <AlertCircle className="h-8 w-8 text-destructive" />
              <p className="font-semibold text-charcoal-900">We could not load destinations</p>
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" onClick={() => setRetryNonce((current) => current + 1)}>
                Try again
              </Button>
            </CardContent>
          </Card>
        ) : destinations.length === 0 ? (
          <Card>
            <CardContent className="py-14 text-center">
              <Compass className="mx-auto h-10 w-10 text-gold-600" />
              <h3 className="mt-4 text-lg font-bold text-charcoal-900">No destinations found</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Try a broader search or remove one of your filters.
              </p>
              <Button className="mt-5" variant="outline" onClick={resetFilters}>
                Reset filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  isSaved={savedIds.has(destination.id)}
                  isSaving={savingId === destination.id}
                  onToggleSaved={(item) => void toggleSaved(item)}
                />
              ))}
            </div>

            {pagination?.hasMore && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  size="lg"
                  disabled={isLoadingMore}
                  onClick={() => setPage((current) => current + 1)}
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading more
                    </>
                  ) : (
                    'Load more destinations'
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
