import { useEffect, useState } from 'react';
import { fetchContentOverview, type ContentOverviewResponse } from '@/services/contentApi';

interface UseContentOverviewResult {
  data: ContentOverviewResponse | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useContentOverview(): UseContentOverviewResult {
  const [data, setData] = useState<ContentOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchContentOverview();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch content overview'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return { data, loading, error, refetch: load };
}