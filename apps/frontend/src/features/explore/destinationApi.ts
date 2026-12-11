import { apiClient, type ApiSuccessResponse } from '@/lib/api';
import type {
  Destination,
  DestinationListData,
  DestinationPagination,
  DestinationQuery,
} from './types';

export interface DestinationListResponse {
  data: DestinationListData;
  pagination: DestinationPagination;
}

export async function fetchDestinations(
  query: DestinationQuery,
  signal?: AbortSignal
): Promise<DestinationListResponse> {
  const response = await apiClient.get<
    ApiSuccessResponse<DestinationListData> & { meta: { pagination: DestinationPagination } }
  >('/destinations', {
    params: query,
    signal,
  });

  return {
    data: response.data.data,
    pagination: response.data.meta.pagination,
  };
}

export async function fetchDestination(slug: string, signal?: AbortSignal): Promise<Destination> {
  const response = await apiClient.get<ApiSuccessResponse<Destination>>(`/destinations/${slug}`, {
    signal,
  });
  return response.data.data;
}

export async function fetchWishlist(signal?: AbortSignal): Promise<string[]> {
  const response = await apiClient.get<ApiSuccessResponse<{ destinationIds: string[] }>>(
    '/destinations/wishlist',
    { signal }
  );
  return response.data.data.destinationIds;
}

export async function saveDestination(destinationId: string): Promise<string[]> {
  const response = await apiClient.post<ApiSuccessResponse<{ destinationIds: string[] }>>(
    `/destinations/${destinationId}/wishlist`
  );
  return response.data.data.destinationIds;
}

export async function removeSavedDestination(destinationId: string): Promise<string[]> {
  const response = await apiClient.delete<ApiSuccessResponse<{ destinationIds: string[] }>>(
    `/destinations/${destinationId}/wishlist`
  );
  return response.data.data.destinationIds;
}
