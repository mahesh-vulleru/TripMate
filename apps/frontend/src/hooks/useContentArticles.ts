import { useState, useCallback, useEffect, useMemo } from 'react';
import { fetchContentArticles, type ContentArticlesParams, type ContentArticlesResponse } from '@/services/contentApi';
import type { BlogArticle } from '@/types/content.types';

interface UseContentArticlesOptions {
  initialParams?: ContentArticlesParams;
}

interface UseContentArticlesResult {
  articles: BlogArticle[];
  loading: boolean;
  error: Error | null;
  pagination: ContentArticlesResponse['pagination'] | null;
  params: ContentArticlesParams;
  setParams: (params: ContentArticlesParams | ((prev: ContentArticlesParams) => ContentArticlesParams)) => void;
  resetParams: () => void;
  refetch: () => Promise<void>;
}

export function useContentArticles({ initialParams = {} }: UseContentArticlesOptions = {}): UseContentArticlesResult {
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [pagination, setPagination] = useState<ContentArticlesResponse['pagination'] | null>(null);
  const [params, setParamsState] = useState<ContentArticlesParams>({
    status: 'all',
    search: '',
    tag: '',
    page: 1,
    limit: 10,
    ...initialParams,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchContentArticles(params);
      setArticles(response.items);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch articles'));
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    load();
  }, [load]);

  const setParams = useCallback((newParams: ContentArticlesParams | ((prev: ContentArticlesParams) => ContentArticlesParams)) => {
    setParamsState((prev) => {
      const updated = typeof newParams === 'function' ? newParams(prev) : newParams;
      return { ...updated, page: updated.page ?? 1 };
    });
  }, []);

  const resetParams = useCallback(() => {
    setParamsState({
      status: 'all',
      search: '',
      tag: '',
      page: 1,
      limit: 10,
    });
  }, []);

  const refetch = useCallback(async () => {
    await load();
  }, [load]);

  return {
    articles,
    loading,
    error,
    pagination,
    params,
    setParams,
    resetParams,
    refetch,
  };
}