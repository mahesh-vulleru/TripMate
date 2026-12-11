import type { ContentOverviewMetrics } from '@/types/content.types';

function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  subText?: string;
  className?: string;
}

function KpiCard({ label, value, icon, subText, className }: KpiCardProps) {
  return (
    <div className={`bg-cream-50 border border-border rounded-xl p-5 transition-shadow hover:shadow-md ${className ?? ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
          <p className="mt-1 text-2xl sm:text-3xl font-bold text-charcoal-900 tabular-nums">{value}</p>
          {subText && <p className="mt-1.5 text-xs text-muted-foreground">{subText}</p>}
        </div>
        <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
      </div>
    </div>
  );
}

function KpiCardSkeleton() {
  return (
    <div className="bg-cream-50 border border-border rounded-xl p-5 animate-pulse">
      <div className="h-3 w-3/4 bg-cream-200 rounded mb-3" />
      <div className="h-8 w-1/2 bg-cream-200 rounded mb-2" />
      <div className="h-3 w-1/3 bg-cream-200 rounded" />
      <div className="mt-4 h-10 w-10 bg-cream-200 rounded-lg" />
    </div>
  );
}

interface ContentKpiCardsProps {
  metrics: ContentOverviewMetrics | null;
  loading?: boolean;
  error: Error | null;
  onRetry?: () => void;
}

export function ContentKpiCards({ metrics, loading = false, error, onRetry }: ContentKpiCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="status" aria-label="Loading KPI metrics">
        <KpiCardSkeleton />
        <KpiCardSkeleton />
        <KpiCardSkeleton />
        <KpiCardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-cream-50 border border-red-200 rounded-xl p-6 text-center" role="alert">
        <p className="text-sm text-red-700 mb-3">Failed to load KPI metrics</p>
        <p className="text-xs text-red-600 mb-4">{error.message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  if (!metrics) {
    return null;
  }

  const { totalPublishedGuides, draftArticles, pendingReviews, totalMonthlyViews, localizationCoveragePercent } = metrics;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Content KPI metrics">
      <KpiCard
        label="Published Guides"
        value={totalPublishedGuides}
        icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-2.25-4.5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" /></svg>}
        subText={`${localizationCoveragePercent}% localized`}
      />
      <KpiCard
        label="Draft Articles"
        value={draftArticles}
        icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75z" /></svg>}
        subText="Awaiting author edits"
      />
      <KpiCard
        label="Pending Reviews"
        value={pendingReviews}
        icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.249-8.25-3.285z" /></svg>}
        subText="Needs editorial review"
      />
      <KpiCard
        label="Monthly Views"
        value={formatNumber(totalMonthlyViews)}
        icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        subText="Last 30 days"
      />
    </div>
  );
}