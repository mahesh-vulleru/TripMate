import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { findTrips, createTrip } = vi.hoisted(() => ({
  findTrips: vi.fn(),
  createTrip: vi.fn(),
}));

vi.mock('../../models/Trip.js', () => ({
  Trip: {
    find: findTrips,
    create: createTrip,
  },
}));

import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';

const app = createApp();
const userId = '507f1f77bcf86cd799439011';

function userToken(isDemo = false): string {
  return signAuthToken({
    sub: isDemo ? 'demo-user' : userId,
    email: 'traveler@tripmate.dev',
    role: 'user',
    ...(isDemo ? { isDemo: true } : {}),
  });
}

describe('Traveler trip API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns an authenticated user only their persisted trips and overview stats', async () => {
    const records = [
      {
        _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439012'),
        title: 'Kyoto getaway',
        destination: 'Kyoto, Japan',
        startDate: new Date('2099-04-10T00:00:00.000Z'),
        endDate: new Date('2099-04-15T00:00:00.000Z'),
      },
    ];
    const lean = vi.fn().mockResolvedValue(records);
    const sort = vi.fn().mockReturnValue({ lean });
    findTrips.mockReturnValue({ sort });

    const response = await request(app)
      .get('/api/v1/trips/overview')
      .set('Authorization', `Bearer ${userToken()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.trips).toEqual([
      {
        id: '507f1f77bcf86cd799439012',
        title: 'Kyoto getaway',
        destination: 'Kyoto, Japan',
        startDate: '2099-04-10',
        endDate: '2099-04-15',
        status: 'upcoming',
      },
    ]);
    expect(response.body.data.stats).toEqual({
      totalTrips: 1,
      upcomingTrips: 1,
      completedTrips: 0,
      destinations: 1,
    });
    expect(response.body.data.readOnly).toBe(false);
    expect(findTrips).toHaveBeenCalledWith({ userId });
    expect(sort).toHaveBeenCalledWith({ startDate: 1 });
  });

  it('requires authentication to read the trip overview', async () => {
    const response = await request(app).get('/api/v1/trips/overview');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('UNAUTHORIZED');
    expect(findTrips).not.toHaveBeenCalled();
  });

  it('serves isolated demo trips only to the user demo role', async () => {
    const userDemoResponse = await request(app)
      .get('/api/v1/trips/overview')
      .set('Authorization', `Bearer ${userToken(true)}`);
    const adminDemoToken = signAuthToken({
      sub: 'demo-admin',
      email: 'admin@tripmate.demo',
      role: 'admin',
      isDemo: true,
    });
    const adminDemoResponse = await request(app)
      .get('/api/v1/trips/overview')
      .set('Authorization', `Bearer ${adminDemoToken}`);

    expect(userDemoResponse.status).toBe(200);
    expect(userDemoResponse.body.data.readOnly).toBe(true);
    expect(userDemoResponse.body.data.trips).toHaveLength(2);
    expect(adminDemoResponse.status).toBe(403);
    expect(adminDemoResponse.body.code).toBe('FORBIDDEN_DEMO_ROLE');
    expect(findTrips).not.toHaveBeenCalled();
  });

  it('persists a new trip under the authenticated user', async () => {
    const payload = {
      title: 'Kyoto getaway',
      destination: 'Kyoto, Japan',
      startDate: '2099-04-10',
      endDate: '2099-04-15',
    };
    createTrip.mockResolvedValue({
      id: '507f1f77bcf86cd799439012',
      ...payload,
      startDate: new Date('2099-04-10T00:00:00.000Z'),
      endDate: new Date('2099-04-15T00:00:00.000Z'),
    });

    const response = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${userToken()}`)
      .send(payload);

    expect(response.status).toBe(201);
    expect(response.body.data.trip).toMatchObject({
      id: '507f1f77bcf86cd799439012',
      title: payload.title,
      destination: payload.destination,
      startDate: payload.startDate,
      endDate: payload.endDate,
    });
    expect(createTrip).toHaveBeenCalledWith({
      ...payload,
      startDate: new Date('2099-04-10T00:00:00.000Z'),
      endDate: new Date('2099-04-15T00:00:00.000Z'),
      userId,
    });
  });

  it('rejects invalid date ranges and keeps demo sessions read-only', async () => {
    const invalidResponse = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${userToken()}`)
      .send({
        title: 'Kyoto getaway',
        destination: 'Kyoto, Japan',
        startDate: '2099-04-15',
        endDate: '2099-04-10',
      });

    const demoResponse = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${userToken(true)}`)
      .send({
        title: 'Kyoto getaway',
        destination: 'Kyoto, Japan',
        startDate: '2099-04-10',
        endDate: '2099-04-15',
      });

    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.code).toBe('VALIDATION_ERROR');
    expect(demoResponse.status).toBe(403);
    expect(demoResponse.body.code).toBe('DEMO_READ_ONLY');
    expect(createTrip).not.toHaveBeenCalled();
  });
});
