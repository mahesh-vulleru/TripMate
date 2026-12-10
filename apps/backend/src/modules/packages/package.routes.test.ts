import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { TravelPackage } from '../../models/TravelPackage.js';

const app = createApp();
const item = {
  _id: '507f1f77bcf86cd799439011', title: 'Japan Cultural Trail', slug: 'japan-cultural-trail',
  destinationSlugs: ['tokyo', 'kyoto'], destinations: ['Tokyo', 'Kyoto'],
  description: 'A cultural trip.', duration: '10 Days / 9 Nights', durationDays: 10,
  price: 3450, currency: 'USD', category: 'cultural', imageUrl: 'https://example.com/japan.jpg',
  highlights: ['Tea ceremony'], includedServices: ['Rail pass'], featured: true,
};

afterEach(() => vi.restoreAllMocks());

describe('Travel package APIs', () => {
  it('returns filtered, sorted, paginated package records', async () => {
    const chain = { sort: vi.fn().mockReturnThis(), skip: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(), lean: vi.fn().mockResolvedValue([item]) };
    vi.spyOn(TravelPackage, 'find').mockReturnValue(chain as unknown as ReturnType<typeof TravelPackage.find>);
    vi.spyOn(TravelPackage, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(TravelPackage, 'distinct').mockResolvedValue(['cultural']);
    const response = await request(app).get('/api/v1/packages').query({ category: 'cultural', search: 'Kyoto', minPrice: 1000, maxPrice: 4000, sort: 'price-low', page: 1, limit: 12 });
    expect(response.status).toBe(200);
    expect(response.body.data.items[0]).toMatchObject({ id: item._id, slug: item.slug, price: 3450 });
    expect(response.body.data.filters.categories).toEqual(['cultural']);
    expect(response.body.meta.pagination).toMatchObject({ page: 1, total: 1, hasMore: false });
    expect(TravelPackage.find).toHaveBeenCalledWith({ category: 'cultural', price: { $gte: 1000, $lte: 4000 }, $or: [expect.objectContaining({ title: expect.any(RegExp) }), expect.objectContaining({ destinations: expect.any(RegExp) }), expect.objectContaining({ description: expect.any(RegExp) })] });
  });

  it('returns package detail by slug and 404s for unknown packages', async () => {
    const lean = vi.fn().mockResolvedValueOnce(item).mockResolvedValueOnce(null);
    vi.spyOn(TravelPackage, 'findOne').mockReturnValue({ lean } as unknown as ReturnType<typeof TravelPackage.findOne>);
    const found = await request(app).get('/api/v1/packages/japan-cultural-trail');
    const missing = await request(app).get('/api/v1/packages/missing-package');
    expect(found.status).toBe(200);
    expect(found.body.data.slug).toBe(item.slug);
    expect(missing.status).toBe(404);
    expect(missing.body.code).toBe('PACKAGE_NOT_FOUND');
  });

  it('validates unsupported package categories', async () => {
    const response = await request(app).get('/api/v1/packages').query({ category: 'luxury' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an inverted package price range', async () => {
    const response = await request(app).get('/api/v1/packages').query({ minPrice: 4000, maxPrice: 1000 });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });
});
