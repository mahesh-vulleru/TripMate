import { useContentOverview } from '@/hooks/useContentOverview';
import { ContentKpiCards } from '@/components/content/ContentKpiCards';
import { RecentActivityPreview } from '@/components/content/RecentActivityPreview';

export function ContentOverviewPage() {
  const { data, loading, error, refetch } = useContentOverview();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal-900">Content Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Key metrics and recent activity across all content types
        </p>
      </div>

      <ContentKpiCards
        metrics={data ?? null}
        loading={loading}
        error={error}
        onRetry={refetch}
      />

      <RecentActivityPreview items={data?.recentActivity ?? []} loading={loading} />
    </div>
  );
}