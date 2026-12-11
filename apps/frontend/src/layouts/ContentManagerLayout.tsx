import {
  BarChart2,
  FileText,
  Globe,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { DemoModeBanner } from '@/components/demo/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';

interface ContentManagerNavigationItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

function NavigationLink({
  item,
  compact = false,
}: {
  item: ContentManagerNavigationItem;
  compact?: boolean;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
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

export function ContentManagerLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleReturnToDemoCenter = () => {
    navigate('/#demo-center');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  useEffect(() => {
    if (!user || user.role !== 'content_manager') {
      navigate('/#demo-center');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'content_manager') {
    return null;
  }

  const navigation: ContentManagerNavigationItem[] = [
    {
      label: 'Overview',
      to: '/content',
      icon: LayoutDashboard,
    },
    {
      label: 'Destination Guides',
      to: '/content/destinations',
      icon: Globe,
    },
    {
      label: 'Blog & Itineraries',
      to: '/content/articles',
      icon: FileText,
    },
    {
      label: 'Media Library',
      to: '/content/media',
      icon: Image,
    },
    {
      label: 'Promo Banners',
      to: '/content/banners',
      icon: BarChart2,
    },
    {
      label: 'Localization',
      to: '/content/localization',
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <button
        type="button"
        className="md:hidden fixed top-4 left-4 z-50 h-10 w-10 rounded-lg bg-charcoal-900 text-cream-50"
        onClick={() => setIsSidebarOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside
        className={`
          fixed inset-y-0 left-0 z-40 md:static md:z-auto w-64 flex-col border-r border-border bg-cream-50 p-4
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
        aria-label="Content Manager navigation"
      >
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-lg text-charcoal-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Sparkles className="h-4 w-4 text-charcoal-900" />
            </span>
            <span>Content Manager</span>
          </Link>
          <button
            type="button"
            className="md:hidden h-8 w-8 rounded-lg bg-cream-200 text-charcoal-900"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1" aria-label="Content Manager navigation">
          {navigation.map((item) => (
            <NavigationLink key={item.label} item={item} />
          ))}
        </nav>

        <div className="border-t border-border pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="truncate text-sm font-medium">{user?.name}</span>
            <Badge variant="default">content_manager</Badge>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => void handleLogout()}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-charcoal-900/50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="flex-1 flex flex-col">
        <DemoModeBanner />
        <header className="flex h-14 items-center justify-between border-b border-border bg-cream-50 px-6">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-charcoal-900 md:hidden">Content Manager</span>
            <span className="text-sm font-semibold text-charcoal-900 hidden md:block">
              {navigation.find((n) => n.to === location.pathname)?.label ?? 'Content Manager'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{user?.email}</span>
            <Button variant="secondary" size="sm" onClick={handleReturnToDemoCenter} className="h-8 text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Demo Center
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}