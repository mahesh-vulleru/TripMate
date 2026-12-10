import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-20 text-center space-y-4">
      <h1 className="text-3xl font-bold text-charcoal-900">Access Denied</h1>
      <p className="text-sm text-muted-foreground">
        You do not have permission to view this area.
      </p>
      <Link to="/">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
