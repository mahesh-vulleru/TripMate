import { apiClient, type ApiSuccessResponse } from '@/lib/api';
import type { ContentOverviewMetrics, BlogArticle } from '@/types/content.types';

export interface ContentOverviewResponse extends ContentOverviewMetrics {
  readOnly: boolean;
}

export async function fetchContentOverview(): Promise<ContentOverviewResponse> {
  const res = await apiClient.get<ApiSuccessResponse<ContentOverviewResponse>>('/content/overview');
  return res.data.data;
}

export interface ContentArticlesParams {
  status?: string;
  search?: string;
  tag?: string;
  page?: number;
  limit?: number;
}

export interface ContentArticlesResponse {
  items: BlogArticle[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
  readOnly: boolean;
}

export async function fetchContentArticles(params: ContentArticlesParams = {}): Promise<ContentArticlesResponse> {
  const searchParams = new URLSearchParams();
  if (params.status) searchParams.set('status', params.status);
  if (params.search) searchParams.set('search', params.search);
  if (params.tag) searchParams.set('tag', params.tag);
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.limit) searchParams.set('limit', params.limit.toString());

  const queryString = searchParams.toString();
  const url = `/content/articles${queryString ? `?${queryString}` : ''}`;

  const res = await apiClient.get<ApiSuccessResponse<ContentArticlesResponse>>(url);
  return res.data.data;
}