import type { RecentActivityItem } from '@/types/content.types';

function getTypeIcon(type: RecentActivityItem['type']) {
  switch (type) {
    case 'guide':
      return (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-2.25-4.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" />
        </svg>
      );
    case 'article':
      return (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-2.25-4.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" />
        </svg>
      );
    case 'media':
      return (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008H12.75V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
        </svg>
      );
    case 'banner':
      return (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l4-4m-4 4l-4-4m-6 8a9 9 0 1018 0 9 9 0 00-18 0z" />
        </svg>
      );
  }
}

function getStatusColor(status: string) {
  const lower = status.toLowerCase();
  if (lower === 'published' || lower === 'active') return 'bg-green-100 text-green-700';
  if (lower === 'draft') return 'bg-charcoal-100 text-charcoal-700';
  if (lower === 'in_review' || lower === 'pending') return 'bg-amber-100 text-amber-700';
  if (lower === 'archived' || lower === 'inactive') return 'bg-red-100 text-red-700';
  return 'bg-primary/10 text-primary';
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

interface RecentActivityPreviewProps {
  items: RecentActivityItem[];
  loading?: boolean;
}

export function RecentActivityPreview({ items, loading = false }: RecentActivityPreviewProps) {
  if (loading) {
    return (
      <div className="bg-cream-50 border border-border rounded-xl p-5 animate-pulse space-y-3">
        <div className="h-4 w-1/4 bg-cream-200 rounded" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-8 w-8 bg-cream-200 rounded-lg" />
              <div className="flex-1 space-y-1">
                <div className="h-4 w-3/4 bg-cream-200 rounded" />
                <div className="h-3 w-1/2 bg-cream-200 rounded" />
              </div>
              <div className="h-5 w-16 bg-cream-200 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="bg-cream-50 border border-border rounded-xl p-5 text-center">
        <p className="text-sm text-muted-foreground">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="bg-cream-50 border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold text-charcoal-900 mb-4">Recent Activity</h3>
      <div className="space-y-3">
        {items.slice(0, 5).map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
              {getTypeIcon(item.type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-charcoal-900 truncate">{item.title}</p>
              <p className="text-xs text-muted-foreground capitalize">{item.type}</p>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)} flex-shrink-0`}>
              {item.status.replace('_', ' ')}
            </span>
            <time className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0" dateTime={item.updatedAt}>
              {formatDate(item.updatedAt)}
            </time>
          </div>
        ))}
      </div>
    </div>
  );
}