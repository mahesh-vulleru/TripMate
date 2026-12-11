import { Search, Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
}

export function HeroSection({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
}: HeroSectionProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-charcoal-900 text-cream-50">
      <img
        src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80"
        alt="Scenic open road travel landscape"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="relative z-10 mx-auto max-w-4xl px-6 py-16 text-center sm:px-10 sm:py-24 space-y-6">
        <Badge className="bg-gold-500 text-charcoal-900 border-none">
          Curated Journeys • Smart Planning
        </Badge>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Plan, Explore &amp; Travel Smarter
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-cream-100/90 sm:text-base">
          Discover handpicked destinations, seamless itineraries, and trusted hospitality partners
          in one unified travel platform.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-xl flex-col gap-2 rounded-2xl bg-cream-50/95 p-2 shadow-lg sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search destinations"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Kyoto, Lisbon, Amalfi..."
              className="border-none bg-transparent pl-9 text-charcoal-900 focus-visible:ring-0"
            />
          </div>
          <Button type="submit" size="lg" className="sm:px-6">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a href="#demo-center">
            <Button size="lg">
              <Sparkles className="h-4 w-4" />
              Explore Demo
            </Button>
          </a>
          <Link to="/register">
            <Button
              variant="outline"
              size="lg"
              className="border-cream-200/40 bg-charcoal-800/70 text-cream-50 hover:bg-charcoal-800"
            >
              Create Account
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
