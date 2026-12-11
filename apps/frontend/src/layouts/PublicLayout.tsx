import { Compass, Sparkles } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { Button } from '@/components/ui/Button';
import { getDashboardPathForRole, useAuthStore } from '@/store/authStore';

export function PublicLayout() {
  const { user, logout } = useAuthStore();
  const mobileMenuRef = useRef<HTMLDetailsElement>(null);

  const closeMobileMenu = () => {
    if (mobileMenuRef.current) {
      mobileMenuRef.current.open = false;
    }
  };

  const handleMobileMenuKeyDown = (event: KeyboardEvent<HTMLDetailsElement>) => {
    if (event.key !== 'Escape') return;

    event.preventDefault();
    closeMobileMenu();
    mobileMenuRef.current?.querySelector('summary')?.focus();
  };

  const navigation = [
    { label: 'Explore destinations', to: '/explore' },
    { label: 'Popular destinations', to: '/#popular-destinations', anchor: true },
    { label: 'Travel packages', to: '/packages' },
    { label: 'Categories', to: '/#travel-categories', anchor: true },
    { label: 'About TripMate', to: '/#about-tripmate', anchor: true },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-charcoal-900 focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-cream-50/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-charcoal-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-charcoal-900">
              <Compass className="h-5 w-5" />
            </span>
            <span>TripMate</span>
          </Link>

          <nav aria-label="Public navigation" className="hidden items-center gap-4 lg:flex">
            {navigation.map((item) =>
              item.anchor ? (
                <a
                  key={item.label}
                  href={item.to}
                  className="text-sm font-medium text-charcoal-900 hover:underline"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className="text-sm font-medium text-charcoal-900 hover:underline"
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-2">
            <details
              ref={mobileMenuRef}
              onKeyDown={handleMobileMenuKeyDown}
              className="relative lg:hidden"
            >
              <summary className="cursor-pointer list-none rounded-lg border border-border px-3 py-2 text-sm font-semibold text-charcoal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Menu
              </summary>
              <nav
                aria-label="Mobile public navigation"
                className="absolute right-0 top-12 z-40 grid min-w-56 gap-1 rounded-xl border border-border bg-card p-2 shadow-lg"
              >
                {navigation.map((item) =>
                  item.anchor ? (
                    <a
                      key={item.label}
                      href={item.to}
                      onClick={closeMobileMenu}
                      className="rounded-lg px-3 py-2 text-sm text-charcoal-900 hover:bg-secondary"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      onClick={closeMobileMenu}
                      className="rounded-lg px-3 py-2 text-sm text-charcoal-900 hover:bg-secondary"
                    >
                      {item.label}
                    </NavLink>
                  )
                )}
              </nav>
            </details>

            <a href="/#demo-center" className="hidden sm:inline-flex">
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
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>

      <BackToTopButton />

      <footer className="border-t border-border bg-cream-100 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} TripMate. Built for seamless travel planning.
      </footer>
    </div>
  );
}