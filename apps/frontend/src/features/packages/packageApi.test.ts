import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/lib/api';
import { fetchPackage, fetchPackages } from './packageApi';

describe('travel package API client', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('requests packages using category, search, and sort filters', async () => {
    const get = vi.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true, message: 'Travel packages retrieved',
        data: { items: [], filters: { categories: ['cultural'] } },
        meta: { pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasMore: false } },
      },
    });

    const result = await fetchPackages({ search: 'Kyoto', category: 'cultural', minPrice: 1200, maxPrice: 4000, sort: 'price-low', page: 1, limit: 12 });

    expect(get).toHaveBeenCalledWith('/packages', {
      params: { search: 'Kyoto', category: 'cultural', minPrice: 1200, maxPrice: 4000, sort: 'price-low', page: 1, limit: 12 },
      signal: undefined,
    });
    expect(result.pagination.total).toBe(0);
  });

  it('requests package details by slug', async () => {
    const item = { id: '1', title: 'Japan Cultural Trail', slug: 'japan-cultural-trail' };
    vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { success: true, message: 'Package retrieved', data: item } });
    await expect(fetchPackage('japan-cultural-trail')).resolves.toEqual(item);
  });
});
