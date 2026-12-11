import { ArrowLeft, CalendarDays, Check, MapPin, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { fetchPackage } from '@/features/packages/packageApi';
import type { TravelPackage } from '@/features/packages/types';
import { getApiErrorMessage } from '@/lib/api';

export function PackageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [travelPackage, setTravelPackage] = useState<TravelPackage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [travelerCount, setTravelerCount] = useState(1);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    void fetchPackage(slug, controller.signal)
      .then(setTravelPackage)
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(reason, 'Unable to load this package'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  if (isLoading) {
    return (
      <div
        className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6"
        role="status"
        aria-label="Loading package"
      >
        <div className="h-10 w-40 rounded bg-cream-200" />
        <div className="mt-8 h-96 rounded-2xl bg-cream-200" />
      </div>
    );
  }

  if (error || !travelPackage) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-charcoal-900">
          Package unavailable
        </h1>
        <p role="alert" className="mt-3 text-sm text-muted-foreground">
          {error ?? 'This travel package does not exist.'}
        </p>
        <Link to="/packages" className="mt-6 inline-block">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            All packages
          </Button>
        </Link>
      </div>
    );
  }

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: travelPackage.currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const price = formatPrice(travelPackage.price);
  const dailyPrice = formatPrice(
    travelPackage.price / travelPackage.durationDays,
  );
  const groupPrice = formatPrice(travelPackage.price * travelerCount);

  const sharePackage = async () => {
    setShareMessage(null);
    setShareError(null);

    const shareData = {
      title: travelPackage.title,
      text: `${travelPackage.title} — ${travelPackage.destinations.join(', ')}`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setShareMessage('Package shared.');
        return;
      } catch (reason) {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareMessage('Package link copied.');
    } catch {
      setShareError(
        'Could not copy the package link. Please copy the page address from your browser.',
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/packages"
        className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal-900 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        All travel packages
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)] lg:items-start">
        <div>
          <div className="relative h-72 overflow-hidden rounded-2xl bg-cream-200 sm:h-[26rem]">
            <img
              src={travelPackage.imageUrl}
              alt={travelPackage.destinations.join(', ')}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-transparent to-transparent" />
            <div className="absolute left-5 top-5 flex gap-2">
              <Badge className="border-none bg-cream-50 text-charcoal-900 capitalize">
                {travelPackage.category}
              </Badge>
              {travelPackage.featured && (
                <Badge className="border-none bg-gold-400 text-charcoal-900">
                  Featured journey
                </Badge>
              )}
            </div>
            <div className="absolute inset-x-5 bottom-5 text-cream-50">
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {travelPackage.title}
              </h1>
              <p className="mt-2 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {travelPackage.destinations.join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-7">
            <section>
              <h2 className="text-xl font-bold text-charcoal-900">
                About this journey
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                {travelPackage.description}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-charcoal-900">
                Journey highlights
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {travelPackage.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2 text-sm leading-6 text-muted-foreground"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-gold-600" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-charcoal-900">
                Included in your package
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {travelPackage.includedServices.map((service) => (
                  <li
                    key={service}
                    className="flex items-start gap-2 text-sm leading-6 text-muted-foreground"
                  >
                    <Check className="mt-1 h-4 w-4 shrink-0 text-gold-600" />
                    {service}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <Card className="lg:sticky lg:top-24">
          <CardContent className="space-y-5 p-6">
            <Badge variant="secondary" className="capitalize">
              {travelPackage.category} escape
            </Badge>

            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              {travelPackage.duration}
            </p>

            <div className="border-t border-border pt-5">
              <p className="text-sm text-muted-foreground">
                Package price per traveler
              </p>
              <p className="mt-1 text-3xl font-extrabold text-charcoal-900">
                {price}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                About {dailyPrice} per day
              </p>

              <label className="mt-4 block text-sm font-medium text-charcoal-900">
                Travelers
                <input
                  aria-label="Travelers"
                  aria-describedby="traveler-count-hint"
                  type="number"
                  min="1"
                  max="20"
                  value={travelerCount}
                  onChange={(event) =>
                    setTravelerCount(
                      Math.min(20, Math.max(1, Number(event.target.value) || 1)),
                    )
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm"
                />
              </label>
              <p id="traveler-count-hint" className="mt-1 text-xs text-muted-foreground">
                Choose between 1 and 20 travelers.
              </p>

              <p aria-live="polite" aria-atomic="true" className="mt-3 text-sm text-muted-foreground">
                Estimated total for {travelerCount}{' '}
                {travelerCount === 1 ? 'traveler' : 'travelers'}:{' '}
                <span className="font-semibold text-charcoal-900">
                  {groupPrice}
                </span>
              </p>
            </div>

            <Button
              className="w-full"
              variant="outline"
              onClick={() => void sharePackage()}
            >
              <Share2 className="h-4 w-4" />
              Share package
            </Button>
            {shareMessage && (
              <p role="status" className="text-sm text-green-700">
                {shareMessage}
              </p>
            )}
            {shareError && (
              <p role="alert" className="text-sm text-destructive">
                {shareError}
              </p>
            )}

            <div className="space-y-3 border-t border-border pt-5">
              <p className="text-sm font-semibold text-charcoal-900">
                Destinations
              </p>
              {travelPackage.destinations.map((destination, index) => (
                <Link
                  key={travelPackage.destinationSlugs[index] ?? destination}
                  to={`/explore/${travelPackage.destinationSlugs[index] ?? ''}`}
                  className="block text-sm text-charcoal-900 underline-offset-4 hover:underline"
                >
                  {destination}{' '}
                  <span className="text-muted-foreground">→</span>
                </Link>
              ))}
            </div>

            <Link to="/packages" className="block">
              <Button className="w-full" variant="outline">
                <ArrowLeft className="h-4 w-4" />
                Back to packages
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}