import type { ContentStatus } from '@/types/content.types';
import { cn } from '@/lib/utils';

interface ContentStatusBadgeProps {
  status: ContentStatus;
  size?: 'sm' | 'md';
  className?: string;
}

const statusStyles: Record<ContentStatus, string> = {
  published: 'bg-emerald-100 text-emerald-800',
  in_review: 'bg-amber-100 text-amber-800',
  draft: 'bg-slate-100 text-slate-800',
  archived: 'bg-rose-100 text-rose-800',
};

const statusLabels: Record<ContentStatus, string> = {
  published: 'Published',
  in_review: 'In Review',
  draft: 'Draft',
  archived: 'Archived',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

export function ContentStatusBadge({ status, size = 'sm', className }: ContentStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        statusStyles[status],
        sizeStyles[size],
        className
      )}
      aria-label={`Status: ${statusLabels[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}