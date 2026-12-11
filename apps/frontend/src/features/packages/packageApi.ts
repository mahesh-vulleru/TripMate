import { apiClient, type ApiSuccessResponse } from '@/lib/api';
import type { PackageListResponse, PackageQuery, TravelPackage } from './types';

export async function fetchPackages(query: PackageQuery, signal?: AbortSignal): Promise<PackageListResponse> {
  const response = await apiClient.get<
    ApiSuccessResponse<PackageListResponse['data']> & { meta: { pagination: PackageListResponse['pagination'] } }
  >('/packages', { params: query, signal });
  return { data: response.data.data, pagination: response.data.meta.pagination };
}

export async function fetchPackage(slug: string, signal?: AbortSignal): Promise<TravelPackage> {
  const response = await apiClient.get<ApiSuccessResponse<TravelPackage>>(`/packages/${slug}`, { signal });
  return response.data.data;
}
