import { ArrowLeft, LogOut, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export function DemoModeBanner() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  if (!user?.isDemo) return null;

  const handleReturnToDemoCenter = () => {
    navigate('/#demo-center');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="border-b border-gold-400/50 bg-charcoal-900 px-4 py-2.5 text-cream-50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-gold-400">
            <Sparkles className="h-4 w-4" />
            Demo Mode
          </span>
          <Badge variant="default" className="bg-gold-500 text-charcoal-900 border-none">
            Role: {user.role.replace('_', ' ')}
          </Badge>
          <span className="text-cream-200/80">Session: Active (Read-Only Sample Data)</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleReturnToDemoCenter}
            className="h-8 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Demo Center
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleLogout()}
            className="h-8 border-charcoal-700 bg-charcoal-800 text-cream-50 hover:bg-charcoal-700 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
