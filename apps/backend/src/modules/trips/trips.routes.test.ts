import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';
import { Trip } from '../../models/Trip.js';

const app = createApp();
const userId = '507f1f77bcf86cd799439012';

function token(options: { isDemo?: boolean; role?: 'user' | 'admin' } = {}) {
  return signAuthToken({
    sub: userId,
    email: 'traveler@example.com',
    role: options.role ?? 'user',
    ...(options.isDemo ? { isDemo: true } : {}),
  });
}

function mockFindChain(items: unknown[]) {
  const chain = {
    sort: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(items),
  };
  vi.spyOn(Trip, 'find').mockReturnValue(chain as unknown as ReturnType<typeof Trip.find>);
  return chain;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Trip APIs', () => {
  it('lists only the authenticated user’s nearest upcoming trips', async () => {
    const trip = {
      _id: '507f1f77bcf86cd799439013',
      title: 'Kyoto Escape',
      destination: 'Kyoto, Japan',
      startDate: '2027-11-12',
      endDate: '2027-11-19',
    };
    const chain = mockFindChain([trip]);
    const response = await request(app)
      .get('/api/v1/trips/upcoming')
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.trips).toEqual([
      {
        id: trip._id,
        title: trip.title,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        status: 'upcoming',
      },
    ]);
    expect(Trip.find).toHaveBeenCalledWith({
      userId,
      startDate: { $gte: new Date().toISOString().slice(0, 10) },
    });
    expect(chain.sort).toHaveBeenCalledWith({ startDate: 1 });
    expect(chain.limit).toHaveBeenCalledWith(3);
    expect(chain.lean).toHaveBeenCalledOnce();
    expect(response.body.data.readOnly).toBe(false);
  });

  it('returns isolated read-only demo trips without querying persisted accounts', async () => {
    const find = vi.spyOn(Trip, 'find');
    const response = await request(app)
      .get('/api/v1/trips/upcoming')
      .set('Authorization', `Bearer ${token({ isDemo: true })}`);

    expect(response.status).toBe(200);
    expect(response.body.data.readOnly).toBe(true);
    expect(response.body.data.trips.every((trip: { status: string }) => trip.status === 'upcoming')).toBe(true);
    expect(find).not.toHaveBeenCalled();
  });

  it('creates a persisted trip owned by the authenticated user', async () => {
    const input = {
      title: 'Kyoto Escape',
      destination: 'Kyoto, Japan',
      startDate: '2027-11-12',
      endDate: '2027-11-19',
    };
    const created = new Trip({
      ...input,
      userId,
      _id: '507f1f77bcf86cd799439013',
    });
    vi.spyOn(Trip, 'create').mockResolvedValue(created);

    const response = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send(input);

    expect(response.status).toBe(201);
    expect(Trip.create).toHaveBeenCalledWith({ ...input, userId });
    expect(response.body.data.trip).toMatchObject({
      title: input.title,
      destination: input.destination,
      startDate: input.startDate,
      endDate: input.endDate,
      status: 'upcoming',
    });
  });

  it('rejects invalid date ranges and demo mutations', async () => {
    const create = vi.spyOn(Trip, 'create');
    const invalidTrip = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({
        title: 'Trip',
        destination: 'Kyoto',
        startDate: '2027-11-20',
        endDate: '2027-11-19',
      });
    const demoTrip = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token({ isDemo: true })}`)
      .send({
        title: 'Kyoto Escape',
        destination: 'Kyoto, Japan',
        startDate: '2027-11-12',
        endDate: '2027-11-19',
      });

    expect(invalidTrip.status).toBe(400);
    expect(invalidTrip.body.code).toBe('VALIDATION_ERROR');
    expect(demoTrip.status).toBe(403);
    expect(demoTrip.body.code).toBe('DEMO_READ_ONLY');
    expect(create).not.toHaveBeenCalled();
  });

  it('requires authentication', async () => {
    const response = await request(app).get('/api/v1/trips/upcoming');
    expect(response.status).toBe(401);
    expect(response.body.code).toBe('UNAUTHORIZED');
  });
});
