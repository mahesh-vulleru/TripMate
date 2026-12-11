import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';
import { Destination } from '../../models/Destination.js';
import { User } from '../../models/User.js';

const app = createApp();

const destination = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Kyoto',
  slug: 'kyoto',
  country: 'Japan',
  location: 'Kansai Region',
  description: 'A cultural escape.',
  category: 'cultural',
  type: 'heritage',
  budget: 'premium',
  startingPrice: 1180,
  currency: 'USD',
  rating: 4.9,
  reviewCount: 2840,
  popularity: 98,
  imageUrl: 'https://example.com/kyoto.jpg',
  gallery: [],
  highlights: ['Tea ceremony'],
  bestTimeToVisit: 'Spring',
  idealDuration: '5 days',
  featured: true,
};

function mockFindChain(items: unknown[]) {
  const chain = {
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(items),
  };
  vi.spyOn(Destination, 'find').mockReturnValue(
    chain as unknown as ReturnType<typeof Destination.find>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Destination APIs', () => {
  it('returns filtered, sorted, and paginated destinations', async () => {
    mockFindChain([destination]);
    vi.spyOn(Destination, 'countDocuments').mockResolvedValue(1);
    vi.spyOn(Destination, 'distinct').mockResolvedValue(['Japan']);

    const response = await request(app).get('/api/v1/destinations').query({
      search: 'Kyoto',
      country: 'Japan',
      category: 'cultural',
      budget: 'premium',
      type: 'heritage',
      sort: 'rating',
      page: 1,
      limit: 6,
    });

    expect(response.status).toBe(200);
    expect(response.body.data.items[0].id).toBe(destination._id);
    expect(response.body.data.filters.countries).toEqual(['Japan']);
    expect(response.body.meta.pagination).toMatchObject({
      page: 1,
      limit: 6,
      total: 1,
      hasMore: false,
    });
    expect(Destination.find).toHaveBeenCalledWith({
      $or: [
        { name: expect.any(RegExp) },
        { country: expect.any(RegExp) },
        { location: expect.any(RegExp) },
      ],
      country: 'Japan',
      category: 'cultural',
      budget: 'premium',
      type: 'heritage',
    });
  });

  it('returns a destination by slug and 404s for unknown slugs', async () => {
    const chain = {
      lean: vi.fn().mockResolvedValueOnce(destination).mockResolvedValueOnce(null),
    };
    vi.spyOn(Destination, 'findOne').mockReturnValue(
      chain as unknown as ReturnType<typeof Destination.findOne>
    );

    const found = await request(app).get('/api/v1/destinations/kyoto');
    const missing = await request(app).get('/api/v1/destinations/not-a-place');

    expect(found.status).toBe(200);
    expect(found.body.data.slug).toBe('kyoto');
    expect(missing.status).toBe(404);
    expect(missing.body.code).toBe('DESTINATION_NOT_FOUND');
  });

  it('persists wishlist changes for authenticated users', async () => {
    const token = signAuthToken({
      sub: '507f1f77bcf86cd799439012',
      email: 'traveler@example.com',
      role: 'user',
    });
    vi.spyOn(Destination, 'findById').mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({ _id: destination._id }),
    } as unknown as ReturnType<typeof Destination.findById>);
    vi.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
      select: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue({ savedDestinationIds: [destination._id] }),
    } as unknown as ReturnType<typeof User.findByIdAndUpdate>);

    const response = await request(app)
      .post(`/api/v1/destinations/${destination._id}/wishlist`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(201);
    expect(response.body.data.destinationIds).toEqual([destination._id]);
  });

  it('rejects wishlist mutations for demo sessions', async () => {
    const token = signAuthToken({
      sub: 'demo-user',
      email: 'demo.traveler@tripmate.demo',
      role: 'user',
      isDemo: true,
    });

    const response = await request(app)
      .post(`/api/v1/destinations/${destination._id}/wishlist`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('DEMO_READ_ONLY');
  });
});
