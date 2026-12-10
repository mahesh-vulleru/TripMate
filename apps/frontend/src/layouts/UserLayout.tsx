import { Compass, LayoutDashboard, LogOut, MapPinned } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { DemoModeBanner } from '@/components/demo/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export function UserLayout() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-cream-50 p-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-charcoal-900 mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Compass className="h-4 w-4" />
          </span>
          <span>TripMate</span>
        </Link>

        <nav className="flex-1 space-y-1">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                isActive ? 'bg-secondary text-charcoal-900' : 'text-muted-foreground hover:bg-secondary'
              }`
            }
          >
            <LayoutDashboard className="h-4 w-4" />
            Traveler Home
          </NavLink>
          <NavLink
            to="/my-trips"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                isActive ? 'bg-secondary text-charcoal-900' : 'text-muted-foreground hover:bg-secondary'
              }`
            }
          >
            <MapPinned className="h-4 w-4" />
            My Trips
          </NavLink>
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
        <nav
          className="flex gap-2 overflow-x-auto border-b border-border bg-cream-50 px-4 py-2 md:hidden"
          aria-label="Traveler navigation"
        >
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                isActive ? 'bg-secondary text-charcoal-900' : 'text-muted-foreground'
              }`
            }
          >
            Traveler Home
          </NavLink>
          <NavLink
            to="/my-trips"
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                isActive ? 'bg-secondary text-charcoal-900' : 'text-muted-foreground'
              }`
            }
          >
            My Trips
          </NavLink>
        </nav>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
