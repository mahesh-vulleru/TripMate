import { ArrowLeft, LogOut, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useDemoGuard } from '@/hooks/useDemoGuard';
import { useEffect, useState } from 'react';

export function DemoModeBanner() {
  const { user, logout } = useAuthStore();
  const { isDemoMode, demoRole, formatRemainingTime, remainingSeconds } = useDemoGuard();
  const navigate = useNavigate();
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    if (!isDemoMode) return;
    const updateTime = () => setTimeString(formatRemainingTime());
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [isDemoMode, formatRemainingTime, remainingSeconds]);

  if (!isDemoMode) return null;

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
            Demo Mode Active
          </span>
          <Badge variant="default" className="bg-gold-500 text-charcoal-900 border-none">
            Role: {demoRole?.replace('_', ' ') ?? 'content_manager'}
          </Badge>
          <span className="text-cream-200/80">
            Isolated sample data in use. Production MongoDB records are protected.
          </span>
          {timeString && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gold-500/20 text-gold-300 font-mono">
              <Sparkles className="h-3 w-3" />
              Session: {timeString} remaining
            </span>
          )}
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