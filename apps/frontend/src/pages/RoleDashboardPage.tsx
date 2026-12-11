import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { AgentCustomerDirectory } from '@/features/agent/AgentCustomerDirectory';
import { AgentItineraryOverview } from '@/features/agent/AgentItineraryOverview';
import { AgentReservationOverview } from '@/features/agent/AgentReservationOverview';
import { AgentPackageFinder } from '@/features/agent/AgentPackageFinder';
import { AITripPlanner } from '@/features/trips/AITripPlanner';
import { UpcomingTripsSection } from '@/features/trips/UpcomingTripsSection';
import { apiClient, type ApiSuccessResponse } from '@/lib/api';
import { type DemoRole, useAuthStore } from '@/store/authStore';

interface RoleDashboardPageProps {
  title: string;
  description: string;
  roleKey: DemoRole;
}

interface DemoDataPayload {
  role: DemoRole;
  readOnly: boolean;
  sampleData: Record<string, unknown>;
}

export function RoleDashboardPage({ title, description, roleKey }: RoleDashboardPageProps) {
  const { user } = useAuthStore();
  const [sampleData, setSampleData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.isDemo) return;

    let active = true;
    setLoading(true);
    apiClient
      .get<ApiSuccessResponse<DemoDataPayload>>(`/demo/${roleKey}`)
      .then((res) => {
        if (active) setSampleData(res.data.data.sampleData);
      })
      .catch(() => {
        if (active) setSampleData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.isDemo, roleKey]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>{title}</CardTitle>
            {user?.isDemo && <Badge>Read-Only Demo</Badge>}
          </div>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Signed in as <span className="font-semibold text-foreground">{user?.email}</span> (role:{' '}
          <span className="font-semibold text-foreground">{user?.role}</span>).
        </CardContent>
      </Card>

      {roleKey === 'user' && <UpcomingTripsSection />}
      {roleKey === 'user' && <AITripPlanner />}
      {roleKey === 'travel_agent' && <AgentPackageFinder />}

      {user?.isDemo && roleKey === 'travel_agent' && sampleData && (
        <AgentCustomerDirectory customers={sampleData.customers} />
      )}

      {user?.isDemo && roleKey === 'travel_agent' && sampleData && (
        <AgentItineraryOverview itineraries={sampleData.itineraries} />
      )}

      {user?.isDemo && roleKey === 'travel_agent' && sampleData && (
        <AgentReservationOverview reservations={sampleData.reservations} />
      )}

      {user?.isDemo && (
        <div className="grid gap-4 md:grid-cols-2">
          {loading && (
            <Card className="md:col-span-2">
              <CardContent className="py-6 text-sm text-muted-foreground">
                Loading isolated sample data...
              </CardContent>
            </Card>
          )}
          {!loading &&
            sampleData &&
            Object.entries(sampleData).map(([section, items]) => (
              <Card key={section}>
                <CardHeader>
                  <CardTitle className="text-base capitalize">
                    {section.replace(/([A-Z])/g, ' $1').trim()}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="overflow-x-auto rounded-lg bg-cream-100 p-3 text-xs text-charcoal-800">
                    {JSON.stringify(items, null, 2)}
                  </pre>
                </CardContent>
              </Card>
            ))}
        </div>
      )}
    </div>
  );
}
