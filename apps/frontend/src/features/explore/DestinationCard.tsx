import { Heart, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import type { Destination } from './types';

interface DestinationCardProps {
  destination: Destination;
  isSaved: boolean;
  isSaving: boolean;
  onToggleSaved: (destination: Destination) => void;
}

export function DestinationCard({
  destination,
  isSaved,
  isSaving,
  onToggleSaved,
}: DestinationCardProps) {
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative h-56 overflow-hidden bg-cream-200">
        <img
          src={destination.imageUrl}
          alt={`${destination.name}, ${destination.country}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex gap-2">
            {destination.featured && (
              <Badge className="border-none bg-charcoal-900 text-cream-50">Featured</Badge>
            )}
            <Badge className="border-none bg-cream-50/95 text-charcoal-900 capitalize">
              {destination.category}
            </Badge>
          </div>
          <button
            type="button"
            aria-label={isSaved ? `Remove ${destination.name} from saved destinations` : `Save ${destination.name}`}
            aria-pressed={isSaved}
            disabled={isSaving}
            onClick={() => onToggleSaved(destination)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-50/95 text-charcoal-900 shadow-sm transition-colors hover:bg-white disabled:opacity-60"
          >
            <Heart className={`h-5 w-5 ${isSaved ? 'fill-destructive text-destructive' : ''}`} />
          </button>
        </div>
      </div>

      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-charcoal-900">{destination.name}</h2>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {destination.location}, {destination.country}
            </p>
          </div>
          <span className="flex items-center gap-1 rounded-md bg-gold-400/20 px-2 py-1 text-sm font-bold">
            <Star className="h-4 w-4 fill-gold-500 text-gold-500" />
            {destination.rating.toFixed(1)}
          </span>
        </div>

        <p className="text-sm leading-6 text-muted-foreground">{destination.description}</p>

        <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted-foreground">From</p>
            <p className="font-bold text-charcoal-900">
              ${destination.startingPrice.toLocaleString()}
              <span className="text-xs font-normal text-muted-foreground"> / traveler</span>
            </p>
          </div>
          <Link to={`/explore/${destination.slug}`}>
            <Button variant="secondary" size="sm">
              View details
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
