import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';
import { Trip } from '../../models/Trip.js';

const app = createApp();
const userId = '507f1f77bcf86cd799439011';
const tripId = '507f1f77bcf86cd799439012';

const tripInput = {
  title: 'Kyoto getaway',
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-15',
};

const savedTrip = {
  _id: new mongoose.Types.ObjectId(tripId),
  ...tripInput,
  userId: new mongoose.Types.ObjectId(userId),
  createdAt: new Date('2099-03-01T00:00:00.000Z'),
  updatedAt: new Date('2099-03-01T00:00:00.000Z'),
};

function token(isDemo = false): string {
  return signAuthToken({
    sub: isDemo ? 'demo-user' : userId,
    email: 'traveler@example.com',
    role: 'user',
    ...(isDemo ? { isDemo: true } : {}),
  });
}

function mockFind(trips: unknown[]) {
  const chain = {
    sort: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(trips),
  };
  vi.spyOn(Trip, 'find').mockReturnValue(
    chain as unknown as ReturnType<typeof Trip.find>
  );
  return chain;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('My Trips API', () => {
  it('lists only trips owned by the authenticated user', async () => {
    const chain = mockFind([savedTrip]);

    const response = await request(app)
      .get('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.readOnly).toBe(false);
    expect(response.body.data.trips[0]).toMatchObject({
      id: tripId,
      title: tripInput.title,
      destination: tripInput.destination,
      startDate: tripInput.startDate,
      endDate: tripInput.endDate,
      status: 'upcoming',
    });
    expect(Trip.find).toHaveBeenCalledWith({ userId });
    expect(chain.sort).toHaveBeenCalledWith({ startDate: -1 });
  });

  it('creates a trip using the authenticated user as its owner', async () => {
    vi.spyOn(Trip, 'create').mockResolvedValue(savedTrip as never);

    const response = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send(tripInput);

    expect(response.status).toBe(201);
    expect(response.body.data.trip).toMatchObject({
      id: tripId,
      title: tripInput.title,
      destination: tripInput.destination,
    });
    expect(Trip.create).toHaveBeenCalledWith({ ...tripInput, userId });
  });

  it('deletes only an owned trip after validating the trip ID', async () => {
    const findOneAndDelete = vi
      .spyOn(Trip, 'findOneAndDelete')
      .mockReturnValue(Promise.resolve(savedTrip) as never);

    const response = await request(app)
      .delete(`/api/v1/trips/${tripId}`)
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(tripId);
    expect(findOneAndDelete).toHaveBeenCalledWith({ _id: tripId, userId });
  });

  it('returns 404 when a trip does not belong to the authenticated user', async () => {
    const findOneAndDelete = vi
      .spyOn(Trip, 'findOneAndDelete')
      .mockReturnValue(Promise.resolve(null) as never);

    const response = await request(app)
      .delete(`/api/v1/trips/${tripId}`)
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('TRIP_NOT_FOUND');
    expect(findOneAndDelete).toHaveBeenCalledWith({ _id: tripId, userId });
  });

  it('validates trip date ranges and keeps demo trips read-only', async () => {
    const create = vi.spyOn(Trip, 'create');
    const invalidResponse = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({ ...tripInput, endDate: '2099-04-09' });
    const demoResponse = await request(app)
      .delete(`/api/v1/trips/${tripId}`)
      .set('Authorization', `Bearer ${token(true)}`);

    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.code).toBe('VALIDATION_ERROR');
    expect(demoResponse.status).toBe(403);
    expect(demoResponse.body.code).toBe('DEMO_READ_ONLY');
    expect(create).not.toHaveBeenCalled();
  });

  it('returns isolated sample trips for demo users without querying MongoDB', async () => {
    const find = vi.spyOn(Trip, 'find');
    const response = await request(app)
      .get('/api/v1/trips')
      .set('Authorization', `Bearer ${token(true)}`);

    expect(response.status).toBe(200);
    expect(response.body.data.readOnly).toBe(true);
    expect(response.body.data.trips).toHaveLength(2);
    expect(find).not.toHaveBeenCalled();
  });
});
