import { CalendarDays, Compass, History, LayoutDashboard, LogOut, MapPinned } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { DemoModeBanner } from '@/components/demo/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

interface TravelerNavigationItem {
  label: string;
  to: string;
  icon: typeof Compass;
}

function TravelerNavigationLink({ item, compact = false }: { item: TravelerNavigationItem; compact?: boolean }) {
  const Icon = item.icon;
  const target = item.to.startsWith('/dashboard#') ? item.to.slice('/dashboard'.length) : item.to;
  const className = compact
    ? 'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal-800 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
    : 'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-charcoal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const content = <><Icon className="h-4 w-4" />{item.label}</>;

  return target.startsWith('#')
    ? <a href={target} className={className}>{content}</a>
    : <Link to={target} className={className}>{content}</Link>;
}

export function UserLayout() {
  const { user, logout } = useAuthStore();
  const navigation = [
    { label: 'Overview', to: '/dashboard#dashboard-overview', icon: LayoutDashboard },
    { label: 'Upcoming trips', to: '/dashboard#upcoming-trips', icon: CalendarDays },
    { label: 'Past journeys', to: '/dashboard#past-journeys', icon: History },
    { label: 'Explore destinations', to: '/explore', icon: MapPinned },
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-cream-50 p-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-charcoal-900 mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Compass className="h-4 w-4" />
          </span>
          <span>TripMate</span>
        </Link>

        <nav aria-label="Traveler navigation" className="flex-1 space-y-1">
          {navigation.map((item, index) => (
            <div key={item.label} className={index === 0 ? '[&>a]:bg-secondary [&>a]:text-charcoal-900 [&>a]:font-semibold' : ''}>
              <TravelerNavigationLink item={item} />
            </div>
          ))}
        </nav>

        <div className="border-t border-border pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate">{user?.name}</span>
            <Badge>{user?.role}</Badge>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => void logout()}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <DemoModeBanner />
        <header className="h-14 border-b border-border bg-cream-50 px-6 flex items-center justify-between md:justify-end">
          <span className="font-bold md:hidden">TripMate</span>
          <span className="text-xs text-muted-foreground">{user?.email}</span>
        </header>
        <nav aria-label="Quick traveler navigation" className="flex gap-1 overflow-x-auto border-b border-border bg-cream-50 p-2 md:hidden">
          {navigation.map((item) => <TravelerNavigationLink key={item.label} item={item} compact />)}
        </nav>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
