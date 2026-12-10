import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import type { TravelPackage } from './types';
import { SavedPackageButton } from './SavedPackageButton';

interface PackageCardProps { travelPackage: TravelPackage }

export function PackageCard({ travelPackage }: PackageCardProps) {
  const formattedPrice = new Intl.NumberFormat(undefined, {
    style: 'currency', currency: travelPackage.currency, maximumFractionDigits: 0,
  }).format(travelPackage.price);

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <Link to={`/packages/${travelPackage.slug}`} aria-label={`View ${travelPackage.title}`} className="relative block h-52 overflow-hidden bg-cream-200 sm:h-60">
        <img src={travelPackage.imageUrl} alt={travelPackage.destinations.join(', ')} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/75 via-transparent to-charcoal-900/10" />
        <div className="absolute left-4 top-4 flex gap-2">
          <Badge className="border-none bg-cream-50 text-charcoal-900 capitalize">{travelPackage.category}</Badge>
          {travelPackage.featured && <Badge className="border-none bg-gold-400 text-charcoal-900">Featured</Badge>}
        </div>
        <p className="absolute inset-x-4 bottom-4 flex items-center gap-1.5 text-sm font-medium text-cream-50"><MapPin className="h-4 w-4 shrink-0" />{travelPackage.destinations.join(' · ')}</p>
      </Link>
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h2 className="text-xl font-bold text-charcoal-900">{travelPackage.title}</h2>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{travelPackage.description}</p>
        </div>
        <div><SavedPackageButton slug={travelPackage.slug} title={travelPackage.title} /></div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="h-4 w-4 text-gold-600" />{travelPackage.duration}</p>
        <div className="flex flex-wrap gap-2">
          {travelPackage.includedServices.slice(0, 2).map((service) => <Badge key={service} variant="secondary" className="font-normal">{service}</Badge>)}
          {travelPackage.includedServices.length > 2 && <Badge variant="secondary" className="font-normal">+{travelPackage.includedServices.length - 2} included</Badge>}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
          <div><p className="text-xs text-muted-foreground">From / traveler</p><p className="text-xl font-bold text-charcoal-900">{formattedPrice}</p></div>
          <Link to={`/packages/${travelPackage.slug}`}><Button variant="secondary" size="sm">View package <ArrowRight className="h-4 w-4" /></Button></Link>
        </div>
      </CardContent>
    </Card>
  );
}
