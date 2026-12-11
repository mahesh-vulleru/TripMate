import { useState, useMemo, useCallback, useEffect } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, Edit, Eye, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { BlogArticle, ContentStatus } from '@/types/content.types';
import { useDemoGuard } from '@/hooks/useDemoGuard';
import { ContentStatusBadge } from './ContentStatusBadge';

const STATUS_OPTIONS: { value: ContentStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'in_review', label: 'In Review' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number): T {
  let timeoutId: ReturnType<typeof setTimeout>;
  return ((...args: unknown[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  }) as T;
}

interface ArticlesDataTableProps {
  articles: BlogArticle[];
  loading: boolean;
  error: Error | null;
  pagination: { page: number; limit: number; totalItems: number; totalPages: number } | null;
  params: { status?: string; search?: string; tag?: string; page?: number; limit?: number };
  onParamsChange: (params: { status?: string; search?: string; tag?: string; page?: number; limit?: number }) => void;
  onRetry: () => void;
  onResetFilters: () => void;
}

export function ArticlesDataTable({
  articles,
  loading,
  error,
  pagination,
  params,
  onParamsChange,
  onRetry,
  onResetFilters,
}: ArticlesDataTableProps) {
  const { guardDemoAction } = useDemoGuard();
  const [debouncedSearch, setDebouncedSearch] = useState(params.search ?? '');
  const [showTagFilter, setShowTagFilter] = useState(false);
  const [allTags, setAllTags] = useState<string[]>([]);

  useEffect(() => {
    const tags = new Set<string>();
    articles.forEach((article) => article.tags.forEach((tag) => tags.add(tag)));
    setAllTags(Array.from(tags).sort());
  }, [articles]);

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      onParamsChange({ search: value || undefined, page: 1 });
    }, 300),
    [onParamsChange]
  );

  const handleStatusChange = useCallback(
    (status: ContentStatus | 'all') => {
      onParamsChange({ status: status === 'all' ? undefined : status, page: 1 });
    },
    [onParamsChange]
  );

  const handleTagChange = useCallback(
    (tag: string) => {
      onParamsChange({ tag: tag || undefined, page: 1 });
      setShowTagFilter(false);
    },
    [onParamsChange]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      onParamsChange({ page });
    },
    [onParamsChange]
  );

  const handleLimitChange = useCallback(
    (limit: number) => {
      onParamsChange({ limit, page: 1 });
    },
    [onParamsChange]
  );

  const handleViewClick = (article: BlogArticle) => {
    guardDemoAction(`View article "${article.title}"`, () => {
      console.log('View article:', article.id);
    });
  };

  const handleEditClick = (article: BlogArticle) => {
    guardDemoAction(`Edit article "${article.title}"`, () => {
      console.log('Edit article:', article.id);
    });
  };

  const hasFilters = Boolean(params.search || params.status || params.tag);

  if (loading && articles.length === 0) {
    return (
      <div className="bg-cream-50 border border-border rounded-xl overflow-hidden" role="status" aria-label="Loading articles">
        <div className="p-4 border-b border-border bg-cream-100">
          <div className="flex items-center gap-4">
            <div className="h-8 w-64 bg-cream-200 rounded animate-pulse" />
            <div className="h-8 w-32 bg-cream-200 rounded animate-pulse" />
            <div className="h-8 w-32 bg-cream-200 rounded animate-pulse" />
            <div className="h-8 w-24 bg-cream-200 rounded animate-pulse" />
            <div className="h-8 w-20 bg-cream-200 rounded animate-pulse" />
            <div className="h-8 w-24 bg-cream-200 rounded animate-pulse" />
          </div>
        </div>
        <div className="divide-y divide-border">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-cream-200 rounded" />
                  <div className="h-3 w-1/2 bg-cream-200 rounded" />
                </div>
                <div className="h-4 w-24 bg-cream-200 rounded" />
                <div className="h-4 w-24 bg-cream-200 rounded" />
                <div className="h-4 w-20 bg-cream-200 rounded" />
                <div className="h-4 w-24 bg-cream-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-cream-50 border border-red-200 rounded-xl p-8 text-center" role="alert">
        <Loader2 className="h-8 w-8 mx-auto text-red-400 mb-3 animate-spin" />
        <p className="text-red-700 font-medium mb-1">Failed to load articles</p>
        <p className="text-sm text-red-600 mb-4">{error.message}</p>
        <Button variant="outline" onClick={onRetry} className="w-auto">
          Retry
        </Button>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="bg-cream-50 border border-border rounded-xl p-8 text-center" role="status">
        {hasFilters ? (
          <>
            <p className="text-charcoal-700 font-medium mb-2">No articles match your filters</p>
            <p className="text-sm text-muted-foreground mb-4">Try adjusting your search or filters</p>
            <Button variant="outline" onClick={onResetFilters} className="w-auto">
              Reset Filters
            </Button>
          </>
        ) : (
          <>
            <p className="text-charcoal-700 font-medium mb-2">No articles found</p>
            <p className="text-sm text-muted-foreground">Start by creating your first article</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="bg-cream-50 border border-border rounded-xl overflow-hidden">
      <div className="p-4 border-b border-border bg-cream-100 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by title, summary, author..."
              value={debouncedSearch}
              onChange={(e) => {
                setDebouncedSearch(e.target.value);
                handleSearchChange(e.target.value);
              }}
              className="pl-10 pr-4 py-2 text-sm"
              aria-label="Search articles"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <select
                value={params.status ?? 'all'}
                onChange={(e) => handleStatusChange(e.target.value as ContentStatus | 'all')}
                className="appearance-none pl-9 pr-8 py-2 text-sm border border-border rounded-lg bg-cream-50 focus:outline-none focus:ring-2 focus:ring-primary"
                aria-label="Filter by status"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {allTags.length > 0 && (
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTagFilter(!showTagFilter)}
                  className="h-9"
                >
                  Tag <ChevronDown className="h-3.5 w-3.5 ml-1" />
                </Button>
                {showTagFilter && (
                  <div className="absolute right-0 top-full mt-1 z-20 bg-cream-50 border border-border rounded-lg shadow-lg py-1 min-w-[160px] max-h-60 overflow-auto">
                    <button
                      type="button"
                      onClick={() => handleTagChange('')}
                      className={`w-full px-3 py-1.5 text-sm text-left ${
                        !params.tag ? 'bg-primary/10 text-primary' : 'hover:bg-charcoal-100'
                      }`}
                    >
                      All tags
                    </button>
                    {allTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleTagChange(tag)}
                        className={`w-full px-3 py-1.5 text-sm text-left ${
                          params.tag === tag ? 'bg-primary/10 text-primary' : 'hover:bg-charcoal-100'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={onResetFilters} className="h-9">
                Reset Filters
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full" role="grid">
          <thead>
            <tr className="border-b border-border bg-cream-100">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Title & Summary
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                Author
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                Languages
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                SEO Score
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                Views
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Updated
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {articles.map((article) => (
              <tr key={article.id} className="hover:bg-cream-100 transition-colors">
                <td className="px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium text-charcoal-900 truncate max-w-xs sm:max-w-md">{article.title}</p>
                    <p className="text-sm text-muted-foreground truncate max-w-xs sm:max-w-md mt-1 line-clamp-2">{article.summary}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="text-xs text-muted-foreground">{article.readTimeMinutes} min read</span>
                      {article.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs h-5 px-2">
                          {tag}
                        </Badge>
                      ))}
                      {article.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs h-5 px-2">
                          +{article.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <p className="text-sm text-charcoal-700">{article.author}</p>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <div className="flex flex-wrap gap-1">
                    {article.languages.map((lang) => (
                      <Badge key={lang} variant="outline" className="text-xs h-5 px-2">
                        {lang}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-medium text-charcoal-900">{article.seoScore}/100</span>
                    <div className="h-1.5 w-16 bg-charcoal-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          article.seoScore >= 80 ? 'bg-green-500' : article.seoScore >= 60 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${article.seoScore}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <p className="text-sm font-mono text-charcoal-700 tabular-nums">{article.views.toLocaleString()}</p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <ContentStatusBadge status={article.status} size="sm" />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <time className="text-sm text-muted-foreground" dateTime={article.updatedAt}>
                    {new Date(article.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </time>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => handleViewClick(article)}
                      aria-label={`View ${article.title}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8"
                      onClick={() => handleEditClick(article)}
                    >
                      <Edit className="h-3.5 w-3.5 mr-1.5" />
                      Edit
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="p-4 border-t border-border bg-cream-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.totalItems)} of {pagination.totalItems} articles
          </div>
          <div className="flex items-center gap-2">
            <select
              value={pagination.limit}
              onChange={(e) => handleLimitChange(parseInt(e.target.value, 10))}
              className="px-3 py-1.5 text-sm border border-border rounded-lg bg-cream-50 focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Items per page"
            >
              <option value={10}>10 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </select>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum: number;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      pageNum === pagination.page
                        ? 'bg-primary text-white'
                        : 'text-charcoal-700 hover:bg-charcoal-100'
                    }`}
                    aria-label={`Page ${pageNum}`}
                    aria-current={pageNum === pagination.page ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}