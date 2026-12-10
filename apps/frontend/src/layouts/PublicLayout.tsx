import { Compass, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { Button } from '@/components/ui/Button';
import { getDashboardPathForRole, useAuthStore } from '@/store/authStore';

export function PublicLayout() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-cream-50/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-charcoal-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-charcoal-900">
              <Compass className="h-5 w-5" />
            </span>
            <span>TripMate</span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link to="/explore" className="hidden text-sm font-semibold text-charcoal-900 sm:inline">
              Explore
            </Link>
            <Link to="/packages" className="hidden text-sm font-semibold text-charcoal-900 sm:inline">
              Packages
            </Link>
            <a href="/#demo-center">
              <Button variant="secondary" size="sm" className="border border-gold-400/60">
                <Sparkles className="h-3.5 w-3.5 text-gold-600" />
                Explore Demo
              </Button>
            </a>
            {user ? (
              <>
                <Link to={getDashboardPathForRole(user.role)}>
                  <Button variant="secondary" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={() => void logout()}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <BackToTopButton />

      <footer className="border-t border-border bg-cream-100 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} TripMate. Built for seamless travel planning.
      </footer>
    </div>
  );
}
