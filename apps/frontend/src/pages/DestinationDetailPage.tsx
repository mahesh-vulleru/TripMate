import { ArrowLeft, CalendarDays, Heart, MapPin, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  fetchDestination,
  fetchWishlist,
  removeSavedDestination,
  saveDestination,
} from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { recordRecentlyViewedDestination } from '@/features/explore/recentlyViewed';
import { getApiErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

function formatCreatedDate(value?: string | null) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();
}

export function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const user = useAuthStore((state) => state.user);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [wishlistError, setWishlistError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    void fetchDestination(slug, controller.signal)
      .then((item) => {
        recordRecentlyViewedDestination(item.slug);
        setDestination(item);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(err, 'Unable to load this destination'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!user || !destination) {
      setIsSaved(false);
      return;
    }

    let active = true;
    void fetchWishlist()
      .then((ids) => {
        if (active) setIsSaved(ids.includes(destination.id));
      })
      .catch((err) => {
        if (active) setWishlistError(getApiErrorMessage(err, 'Unable to load saved destinations'));
      });
    return () => {
      active = false;
    };
  }, [destination, user]);

  const toggleSaved = async () => {
    if (!destination) return;
    if (!user) {
      setWishlistError('Sign in to save destinations to your wishlist.');
      return;
    }

    setIsSaving(true);
    setWishlistError(null);
    try {
      const ids = isSaved
        ? await removeSavedDestination(destination.id)
        : await saveDestination(destination.id);
      setIsSaved(ids.includes(destination.id));
    } catch (err) {
      setWishlistError(getApiErrorMessage(err, 'Unable to update your saved destinations'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6">
        <div className="h-10 w-40 rounded bg-cream-200" />
        <div className="mt-8 h-[28rem] rounded-2xl bg-cream-200" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-charcoal-900">Destination unavailable</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error ?? 'This destination does not exist.'}</p>
        <Link to="/explore">
          <Button className="mt-6" variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Back to destinations
          </Button>
        </Link>
      </div>
    );
  }

  const startingPrice = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: destination.currency,
    maximumFractionDigits: 0,
  }).format(destination.startingPrice);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <Link
        to="/explore"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-charcoal-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to explore
      </Link>

      <section className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="relative h-[22rem] sm:h-[30rem]">
          {destination.imageUrl ? (
            <img
              src={destination.imageUrl}
              alt={`${destination.name}, ${destination.country}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div role="img" aria-label={`${destination.name} image unavailable`} className="flex h-full items-center justify-center bg-cream-200 text-sm text-muted-foreground">
              Image unavailable
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/85 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-cream-50 sm:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-gold-400/40 bg-gold-400/15 text-gold-400 capitalize">
                {destination.category}
              </Badge>
              <Badge className="border-cream-50/20 bg-charcoal-900/50 text-cream-50 capitalize">
                {destination.type}
              </Badge>
              <Badge className={destination.featured ? 'border-none bg-gold-400 text-charcoal-900' : 'border-cream-50/20 bg-charcoal-900/50 text-cream-50'}>
                {typeof destination.featured === 'boolean' ? (destination.featured ? 'Featured' : 'Not featured') : 'Status unavailable'}
              </Badge>
            </div>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{destination.name}</h1>
            <p className="mt-2 flex items-center gap-2 text-base text-cream-200">
              <MapPin className="h-5 w-5" />
              {destination.location}, {destination.country}
            </p>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-charcoal-900">About this destination</h2>
              <p className="mt-3 text-base leading-7 text-muted-foreground">{destination.description}</p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-charcoal-900">Highlights</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {destination.highlights.map((highlight) => (
                  <li key={highlight} className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium">
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            {destination.gallery.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-charcoal-900">More to discover</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {destination.gallery.map((imageUrl) => (
                    <img
                      key={imageUrl}
                      src={imageUrl}
                      alt={`${destination.name} travel view`}
                      className="h-56 w-full rounded-xl object-cover"
                      loading="lazy"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            <Card>
              <CardContent className="space-y-5 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Starting from</p>
                    <p className="text-2xl font-extrabold text-charcoal-900">
                      {startingPrice}
                    </p>
                  </div>
                  <span
                    aria-label={`${destination.rating.toFixed(1)} out of 5 stars`}
                    className="flex items-center gap-1 font-bold"
                  >
                    <Star className="h-5 w-5 fill-gold-500 text-gold-500" />
                    {destination.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Based on {destination.reviewCount.toLocaleString()} traveler reviews
                </p>

                <dl className="space-y-3 border-t border-border pt-4 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <CalendarDays className="h-4 w-4" />
                      Best time
                    </dt>
                    <dd className="text-right font-medium">{destination.bestTimeToVisit}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-foreground">Ideal duration</dt>
                    <dd className="font-medium">{destination.idealDuration}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-foreground">Budget level</dt>
                    <dd className="capitalize font-medium">{destination.budget}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-foreground">Created</dt>
                    <dd className="text-right font-medium">{formatCreatedDate(destination.createdAt)}</dd>
                  </div>
                </dl>

                <Button
                  className="w-full"
                  variant={isSaved ? 'secondary' : 'default'}
                  aria-pressed={isSaved}
                  disabled={isSaving}
                  onClick={() => void toggleSaved()}
                >
                  <Heart className={`h-4 w-4 ${isSaved ? 'fill-destructive text-destructive' : ''}`} />
                  {isSaving ? 'Updating...' : isSaved ? 'Saved to wishlist' : 'Save destination'}
                </Button>
                {!user && (
                  <p className="text-center text-xs text-muted-foreground">
                    <Link to="/login" className="font-semibold text-charcoal-900 underline">
                      Sign in
                    </Link>{' '}
                    to save this destination.
                  </p>
                )}
                {wishlistError && (
                  <p role="alert" className="text-xs text-destructive">
                    {wishlistError}
                  </p>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>
    </div>
  );
}
