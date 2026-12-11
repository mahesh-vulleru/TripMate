import { apiClient, type ApiSuccessResponse } from '@/lib/api';
import type { ContentOverviewMetrics } from '@/types/content.types';

export interface ContentOverviewResponse extends ContentOverviewMetrics {
  readOnly: boolean;
}

export async function fetchContentOverview(): Promise<ContentOverviewResponse> {
  const res = await apiClient.get<ApiSuccessResponse<ContentOverviewResponse>>('/content/overview');
  return res.data.data;
}