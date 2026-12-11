import { LogOut, ShieldCheck, Users } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { DemoModeBanner } from '@/components/demo/DemoModeBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export function AdminLayout() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden md:flex w-64 flex-col bg-charcoal-900 text-cream-50 p-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg mb-8">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-charcoal-900">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span>TripMate Admin</span>
        </Link>

        <nav className="flex-1 space-y-1">
          <NavLink to="/admin" end className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-charcoal-800 text-cream-50' : 'text-cream-200 hover:bg-charcoal-800 hover:text-cream-50'}`}>
            Admin Overview
          </NavLink>
          <NavLink to="/admin/users" end className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-charcoal-800 text-cream-50' : 'text-cream-200 hover:bg-charcoal-800 hover:text-cream-50'}`}>
            <Users className="h-4 w-4" />
            User Management
          </NavLink>
        </nav>

        <div className="border-t border-charcoal-700 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate">{user?.name}</span>
            <Badge variant="default">admin</Badge>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => void logout()}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <DemoModeBanner />
        <header className="h-14 border-b border-border bg-cream-50 px-6 flex items-center justify-between">
          <span className="text-sm font-semibold">Administration Console</span>
          <span className="text-xs text-muted-foreground">{user?.email}</span>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
