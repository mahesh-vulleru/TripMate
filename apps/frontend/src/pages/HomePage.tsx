import {
  Briefcase,
  Building2,
  Car,
  Compass,
  FileText,
  Globe,
  Headphones,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { CategoriesSection } from '@/features/home/CategoriesSection';
import { FeaturedPackagesSection } from '@/features/home/FeaturedPackagesSection';
import { HeroSection } from '@/features/home/HeroSection';
import { PopularDestinationsSection } from '@/features/home/PopularDestinationsSection';
import { RecentlyViewedDestinationsSection } from '@/features/home/RecentlyViewedDestinationsSection';
import {
  type DemoRole,
  getDashboardPathForRole,
  useAuthStore,
} from '@/store/authStore';

interface DemoCardItem {
  id: string;
  name: string;
  description: string;
  icon: typeof Compass;
  role?: DemoRole;
  isPublic?: boolean;
}

const DEMO_DASHBOARDS: DemoCardItem[] = [
  {
    id: 'public',
    name: 'Public Website',
    description: 'Browse the public TripMate experience without authentication.',
    icon: Globe,
    isPublic: true,
  },
  {
    id: 'user',
    name: 'User Dashboard',
    description: 'Explore trips, itineraries, bookings, and travel expenses.',
    icon: Compass,
    role: 'user',
  },
  {
    id: 'admin',
    name: 'Admin Dashboard',
    description: 'Inspect platform users, destinations, bookings, and revenue.',
    icon: ShieldCheck,
    role: 'admin',
  },
  {
    id: 'hotel_partner',
    name: 'Hotel Partner Dashboard',
    description: 'Manage properties, rooms, reservations, and revenue summaries.',
    icon: Building2,
    role: 'hotel_partner',
  },
  {
    id: 'transport_partner',
    name: 'Transport Partner Dashboard',
    description: 'View fleet vehicles, drivers, schedules, and transfer bookings.',
    icon: Car,
    role: 'transport_partner',
  },
  {
    id: 'travel_agent',
    name: 'Travel Agent Dashboard',
    description: 'Organize customers, travel packages, itineraries, and reservations.',
    icon: Briefcase,
    role: 'travel_agent',
  },
  {
    id: 'customer_support',
    name: 'Customer Support Dashboard',
    description: 'Handle support tickets, live chats, refunds, and complaints.',
    icon: Headphones,
    role: 'customer_support',
  },
  {
    id: 'content_manager',
    name: 'Content Manager Dashboard',
    description: 'Curate destination guides, blog articles, media, and schedules.',
    icon: FileText,
    role: 'content_manager',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { demoLogin, user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);

  const handleExploreDemo = async (item: DemoCardItem) => {
    if (item.isPublic) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!item.role) return;

    setDemoError(null);
    setLoadingRole(item.role);

    try {
      await demoLogin(item.role);
      navigate(getDashboardPathForRole(item.role));
    } catch {
      setDemoError(
        'Unable to start demo session. Please ensure the backend is running.',
      );
    } finally {
      setLoadingRole(null);
    }
  };

  const handleSearchSubmit = () => {
    const query = searchQuery.trim();
    navigate(query ? `/explore?q=${encodeURIComponent(query)}` : '/explore');
  };

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    navigate(
      category === 'all'
        ? '/explore'
        : `/explore?category=${encodeURIComponent(category)}`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:space-y-20 sm:px-6 sm:py-14">
      <HeroSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        planHref={user ? getDashboardPathForRole(user.role) : '/register'}
      />

      <CategoriesSection
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <PopularDestinationsSection />

      <FeaturedPackagesSection />

      <RecentlyViewedDestinationsSection />

      <section
        id="why-tripmate"
        className="scroll-mt-24 space-y-6"
        aria-labelledby="why-tripmate-heading"
      >
        <div className="max-w-2xl">
          <Badge variant="secondary">Plan with clarity</Badge>
          <h2
            id="why-tripmate-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900 sm:text-3xl"
          >
            Why plan with TripMate?
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Keep discovery and trip planning connected from your first
            destination search to your saved travel dates.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Explore destinations
              </CardTitle>
              <CardDescription>
                Browse destination details and filters from the TripMate
                catalog.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Compare packages</CardTitle>
              <CardDescription>
                Review package pricing, duration, destinations, and included
                services.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Keep trips organized</CardTitle>
              <CardDescription>
                Create an account to manage upcoming plans and past journeys.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <section
        id="about-tripmate"
        className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-8"
        aria-labelledby="about-tripmate-heading"
      >
        <Badge>About TripMate</Badge>
        <h2
          id="about-tripmate-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900"
        >
          A clearer way to organize your travel plans
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
          TripMate brings destination discovery, curated travel packages, and
          your own trip dates together in one account. Explore at your own pace,
          then sign in to keep upcoming plans and past journeys organized.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/explore">
            <Button variant="secondary">Explore destinations</Button>
          </Link>
          <Link to="/packages">
            <Button variant="outline">Browse packages</Button>
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge>Curated journeys</Badge>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-charcoal-900">
              Ready-made trips, made for you
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Explore itineraries with stays, transfers, and memorable
              experiences already brought together.
            </p>
          </div>
          <Link to="/packages" className="shrink-0">
            <Button variant="secondary">Explore travel packages</Button>
          </Link>
        </div>
      </section>

      <section id="demo-center" className="scroll-mt-20 space-y-6">
        <div className="space-y-2 text-center">
          <Badge variant="dark">8-Dashboard Demo Center</Badge>
          <h2 className="text-2xl font-bold tracking-tight text-charcoal-900 sm:text-3xl">
            Explore Every TripMate Workspace
          </h2>
          <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
            Launch any role-specific dashboard with isolated, read-only sample
            data and short-lived demo sessions.
          </p>
        </div>

        {demoError && (
          <div className="mx-auto max-w-xl rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-center text-sm text-destructive">
            {demoError}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_DASHBOARDS.map((item) => {
            const Icon = item.icon;
            const isBusy = loadingRole === item.role;

            return (
              <Card
                key={item.id}
                className="flex flex-col justify-between"
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20 text-charcoal-900">
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge variant="default">Demo Mode</Badge>
                  </div>
                  <CardTitle className="text-base">{item.name}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed">
                    {item.description}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <Button
                    className="w-full"
                    size="sm"
                    variant={item.isPublic ? 'outline' : 'default'}
                    disabled={isBusy}
                    onClick={() => void handleExploreDemo(item)}
                  >
                    {item.isPublic
                      ? 'Explore Website'
                      : isBusy
                        ? 'Starting Demo...'
                        : 'Explore Demo'}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}