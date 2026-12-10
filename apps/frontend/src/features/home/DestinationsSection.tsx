import { MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { DestinationItem } from './homeData';

interface DestinationsSectionProps {
  destinations: DestinationItem[];
  onResetFilters: () => void;
}

export function DestinationsSection({
  destinations,
  onResetFilters,
}: DestinationsSectionProps) {
  return (
    <section id="destinations" className="scroll-mt-20 space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <Badge>Featured &amp; Popular</Badge>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900 sm:text-3xl">
            Popular Destinations
          </h2>
        </div>
        <Link to="/explore" className="text-xs font-semibold text-charcoal-900 underline-offset-4 hover:underline">
          Explore all destinations
        </Link>
      </div>

      {destinations.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-sm font-medium text-charcoal-900">
              No destinations match your current search or category.
            </p>
            <Button variant="outline" size="sm" onClick={onResetFilters}>
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <Card key={dest.id} className="overflow-hidden flex flex-col">
              <div className="relative h-48 w-full overflow-hidden bg-cream-200">
                <img
                  src={dest.imageUrl}
                  alt={`${dest.name}, ${dest.country}`}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  loading="lazy"
                />
                {dest.featured && (
                  <Badge className="absolute left-3 top-3 bg-charcoal-900 text-cream-50 border-none">
                    Featured
                  </Badge>
                )}
              </div>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{dest.name}</CardTitle>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal-900">
                    <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
                    {dest.rating}
                  </span>
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  {dest.country} • <span className="capitalize">{dest.category}</span>
                </p>
              </CardHeader>
              <CardContent className="mt-auto flex items-center justify-between pt-2">
                <span className="text-sm font-bold text-charcoal-900">
                  From {dest.priceFrom}
                </span>
                <a href="#demo-center">
                  <Button variant="secondary" size="sm">
                    Explore
                  </Button>
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
