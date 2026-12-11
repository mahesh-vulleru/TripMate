import { Briefcase, LogOut } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { DemoModeBanner } from '@/components/demo/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export function PartnerLayout() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-cream-100 p-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-charcoal-900 mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal-900 text-primary">
            <Briefcase className="h-4 w-4" />
          </span>
          <span>Partner Portal</span>
        </Link>

        <nav className="flex-1 space-y-1">
          <Link
            to="/partner"
            className="flex items-center gap-2 rounded-lg bg-cream-200 px-3 py-2 text-sm font-medium text-charcoal-900"
          >
            Partner Workspace
          </Link>
        </nav>

        <div className="border-t border-border pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate">{user?.name}</span>
            <Badge variant="dark">partner</Badge>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={() => void logout()}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <DemoModeBanner />
        <header className="h-14 border-b border-border bg-cream-50 px-6 flex items-center justify-between">
          <span className="text-sm font-semibold">Partner Portal</span>
          <span className="text-xs text-muted-foreground">{user?.email}</span>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
