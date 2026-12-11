import {
  CalendarDays,
  CalendarRange,
  Compass,
  Heart,
  History,
  LayoutDashboard,
  LogOut,
  MapPinned,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { DemoModeBanner } from '@/components/demo/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

interface TravelerNavigationItem {
  label: string;
  to: string;
  icon: typeof Compass;
  end?: boolean;
}

function TravelerNavigationLink({
  item,
  compact = false,
}: {
  item: TravelerNavigationItem;
  compact?: boolean;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        compact
          ? `flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive
                ? 'bg-secondary text-charcoal-900'
                : 'text-charcoal-800 hover:bg-secondary'
            }`
          : `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive
                ? 'bg-secondary text-charcoal-900'
                : 'text-muted-foreground hover:bg-secondary hover:text-charcoal-900'
            }`
      }
    >
      <Icon className="h-4 w-4" />
      {item.label}
    </NavLink>
  );
}

export function UserLayout() {
  const { user, logout } = useAuthStore();
  const navigation: TravelerNavigationItem[] = [
    {
      label: 'Overview',
      to: '/dashboard',
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: 'Upcoming trips',
      to: '/dashboard/trips/upcoming',
      icon: CalendarDays,
    },
    {
      label: 'Past journeys',
      to: '/dashboard/trips/past',
      icon: History,
    },
    {
      label: 'Saved destinations',
      to: '/dashboard/saved',
      icon: Heart,
    },
    {
      label: 'Trip calendar',
      to: '/dashboard/calendar',
      icon: CalendarRange,
    },
    {
      label: 'Explore destinations',
      to: '/explore',
      icon: MapPinned,
    },
    {
      label: 'My Trips',
      to: '/my-trips',
      icon: Compass,
    },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-charcoal-900 focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>
      <aside className="hidden w-64 flex-col border-r border-border bg-cream-50 p-4 md:flex">
        <Link
          to="/"
          className="mb-8 flex items-center gap-2 text-lg font-bold text-charcoal-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Compass className="h-4 w-4" />
          </span>
          <span>TripMate</span>
        </Link>

        <nav
          aria-label="Traveler navigation"
          className="flex-1 space-y-1"
        >
          {navigation.map((item) => (
            <TravelerNavigationLink key={item.label} item={item} />
          ))}
        </nav>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="truncate text-sm font-medium">{user?.name}</span>
            <Badge>{user?.role}</Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => void logout()}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <DemoModeBanner />
        <header className="flex h-14 items-center justify-between border-b border-border bg-cream-50 px-6 md:justify-end">
          <span className="font-bold md:hidden">TripMate</span>
          <span className="text-xs text-muted-foreground">{user?.email}</span>
        </header>

        <nav
          aria-label="Quick traveler navigation"
          className="flex gap-1 overflow-x-auto border-b border-border bg-cream-50 p-2 md:hidden"
        >
          {navigation.map((item) => (
            <TravelerNavigationLink
              key={item.label}
              item={item}
              compact
            />
          ))}
        </nav>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
