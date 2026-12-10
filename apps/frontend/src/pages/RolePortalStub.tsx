import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';

interface RolePortalStubProps {
  title: string;
  description: string;
}

export function RolePortalStub({ title, description }: RolePortalStubProps) {
  const { user } = useAuthStore();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Signed in as <span className="font-semibold text-foreground">{user?.email}</span> (role:{' '}
        <span className="font-semibold text-foreground">{user?.role}</span>). Feature modules can
        now be mounted into this layout.
      </CardContent>
    </Card>
  );
}
