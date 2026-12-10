import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { fetchDestination, fetchDestinations } from './destinationApi';

describe('destination API client', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('passes filters and returns list metadata', async () => {
    const get = vi.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        message: 'Destinations retrieved',
        data: { items: [], filters: { countries: ['Japan'] } },
        meta: {
          pagination: {
            page: 1,
            limit: 6,
            total: 0,
            totalPages: 0,
            hasMore: false,
          },
        },
      },
    });

    const result = await fetchDestinations({
      search: 'Kyoto',
      country: 'Japan',
      sort: 'rating',
      page: 1,
    });

    expect(get).toHaveBeenCalledWith('/destinations', {
      params: {
        search: 'Kyoto',
        country: 'Japan',
        sort: 'rating',
        page: 1,
      },
      signal: undefined,
    });
    expect(result.pagination.total).toBe(0);
  });

  it('requests destination details by slug', async () => {
    const destination = {
      id: '1',
      name: 'Kyoto',
      slug: 'kyoto',
    };
    vi.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, message: 'Destination retrieved', data: destination },
    });

    await expect(fetchDestination('kyoto')).resolves.toEqual(destination);
  });
});
