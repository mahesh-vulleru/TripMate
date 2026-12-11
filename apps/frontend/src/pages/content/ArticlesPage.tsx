import { useContentArticles } from '@/hooks/useContentArticles';
import { ArticlesDataTable } from '@/components/content/ArticlesDataTable';

export function ArticlesPage() {
  const {
    articles,
    loading,
    error,
    pagination,
    params,
    setParams,
    resetParams,
    refetch,
  } = useContentArticles();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal-900">Blog & Itineraries</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage and review all blog articles and travel itineraries
        </p>
      </div>

      <ArticlesDataTable
        articles={articles}
        loading={loading}
        error={error}
        pagination={pagination}
        params={params}
        onParamsChange={setParams}
        onRetry={refetch}
        onResetFilters={resetParams}
      />
    </div>
  );
}