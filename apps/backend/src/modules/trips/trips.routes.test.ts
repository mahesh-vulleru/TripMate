import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../utils/AppError.js';

const { findTrips, createTrip, deleteTrip, generateItinerary } = vi.hoisted(() => ({
  findTrips: vi.fn(),
  createTrip: vi.fn(),
  deleteTrip: vi.fn(),
  generateItinerary: vi.fn(),
}));

vi.mock('../../models/Trip.js', () => ({
  Trip: {
    find: findTrips,
    create: createTrip,
    findOneAndDelete: deleteTrip,
  },
}));

vi.mock('./aiPlanner.service.js', () => ({
  generateItinerary,
}));

import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';

const app = createApp();
const userId = '507f1f77bcf86cd799439011';
const tripId = '507f1f77bcf86cd799439012';

const myTripInput = {
  title: 'Kyoto getaway',
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-15',
};

const plannerInput = {
  destination: 'Kyoto, Japan',
  startDate: '2099-04-10',
  endDate: '2099-04-11',
  interests: ['temples', 'local food'],
  pace: 'balanced',
  budget: 'moderate',
  travelers: 2,
};

const itinerary = {
  summary: 'A balanced two-day visit focused on temples and local food.',
  days: [
    {
      date: '2099-04-10',
      title: 'Historic Kyoto',
      activities: ['Visit a historic temple', 'Explore a nearby food market'],
    },
    {
      date: '2099-04-11',
      title: 'Riverside Kyoto',
      activities: ['Walk through a riverside district', 'Try a local noodle specialty'],
    },
  ],
};

const savedTrip = {
  _id: new mongoose.Types.ObjectId(tripId),
  ...myTripInput,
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
  const lean = vi.fn().mockResolvedValue(trips);
  const sort = vi.fn().mockReturnValue({ lean });

  findTrips.mockReturnValue({ sort });

  return { sort, lean };
}

describe('Trips API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists only trips owned by the authenticated user', async () => {
    const { sort } = mockFind([savedTrip]);

    const response = await request(app)
      .get('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.readOnly).toBe(false);
    expect(response.body.data.trips[0]).toMatchObject({
      id: tripId,
      title: myTripInput.title,
      destination: myTripInput.destination,
      startDate: myTripInput.startDate,
      endDate: myTripInput.endDate,
      status: 'upcoming',
    });
    expect(findTrips).toHaveBeenCalledWith({ userId });
    expect(sort).toHaveBeenCalledWith({ startDate: -1 });
  });

  it('requires authentication to list saved trips', async () => {
    const response = await request(app).get('/api/v1/trips');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('UNAUTHORIZED');
    expect(findTrips).not.toHaveBeenCalled();
  });

  it('creates a trip using the authenticated user as its owner', async () => {
    createTrip.mockResolvedValue(savedTrip);

    const response = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send(myTripInput);

    expect(response.status).toBe(201);
    expect(response.body.data.trip).toMatchObject({
      id: tripId,
      title: myTripInput.title,
      destination: myTripInput.destination,
    });
    expect(createTrip).toHaveBeenCalledWith({ ...myTripInput, userId });
  });

  it('deletes only an owned trip after validating the trip ID', async () => {
    deleteTrip.mockResolvedValue(savedTrip);

    const response = await request(app)
      .delete(`/api/v1/trips/${tripId}`)
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(tripId);
    expect(deleteTrip).toHaveBeenCalledWith({ _id: tripId, userId });
  });

  it('returns 404 when a trip does not belong to the authenticated user', async () => {
    deleteTrip.mockResolvedValue(null);

    const response = await request(app)
      .delete(`/api/v1/trips/${tripId}`)
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('TRIP_NOT_FOUND');
    expect(deleteTrip).toHaveBeenCalledWith({ _id: tripId, userId });
  });

  it('validates trip date ranges and keeps demo trips read-only', async () => {
    const invalidResponse = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({ ...myTripInput, endDate: '2099-04-09' });

    const demoResponse = await request(app)
      .delete(`/api/v1/trips/${tripId}`)
      .set('Authorization', `Bearer ${token(true)}`);

    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.code).toBe('VALIDATION_ERROR');
    expect(demoResponse.status).toBe(403);
    expect(demoResponse.body.code).toBe('DEMO_READ_ONLY');
    expect(createTrip).not.toHaveBeenCalled();
    expect(deleteTrip).not.toHaveBeenCalled();
  });

  it('returns isolated sample trips for demo users without querying the database', async () => {
    const response = await request(app)
      .get('/api/v1/trips')
      .set('Authorization', `Bearer ${token(true)}`);

    expect(response.status).toBe(200);
    expect(response.body.data.readOnly).toBe(true);
    expect(response.body.data.trips).toHaveLength(2);
    expect(findTrips).not.toHaveBeenCalled();
  });

  it('generates a plan using validated trip preferences', async () => {
    generateItinerary.mockResolvedValue(itinerary);

    const response = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token()}`)
      .send(plannerInput);

    expect(response.status).toBe(200);
    expect(response.body.data.itinerary).toEqual(itinerary);
    expect(generateItinerary).toHaveBeenCalledWith(
      plannerInput,
      expect.objectContaining({ model: 'gpt-4o-mini' })
    );
  });

  it('returns a configuration error when the AI provider is not configured', async () => {
    generateItinerary.mockRejectedValue(
      new AppError('AI Trip Planner is not configured.', 503, 'AI_NOT_CONFIGURED')
    );

    const response = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token()}`)
      .send(plannerInput);

    expect(response.status).toBe(503);
    expect(response.body.code).toBe('AI_NOT_CONFIGURED');
    expect(response.body.message).toMatch(/AI Trip Planner is not configured/);
  });

  it('saves a validated itinerary under the authenticated account', async () => {
    createTrip.mockResolvedValue({
      _id: new mongoose.Types.ObjectId(tripId),
      ...plannerInput,
      ...itinerary,
      userId: new mongoose.Types.ObjectId(userId),
      createdAt: new Date('2099-03-01T00:00:00.000Z'),
    });

    const response = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({ ...plannerInput, ...itinerary });

    expect(response.status).toBe(201);
    expect(response.body.data.trip.id).toBe(tripId);
    expect(createTrip).toHaveBeenCalledWith({
      ...plannerInput,
      ...itinerary,
      userId,
    });
  });

  it('rejects mismatched itinerary dates and demo planner requests', async () => {
    const invalidResponse = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({
        ...plannerInput,
        ...itinerary,
        days: itinerary.days.map((day) => ({
          ...day,
          date: '2099-04-12',
        })),
      });

    const demoResponse = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token(true)}`)
      .send(plannerInput);

    expect(invalidResponse.status).toBe(400);
    expect(invalidResponse.body.code).toBe('VALIDATION_ERROR');
    expect(demoResponse.status).toBe(403);
    expect(demoResponse.body.code).toBe('DEMO_READ_ONLY');
    expect(generateItinerary).not.toHaveBeenCalled();
    expect(createTrip).not.toHaveBeenCalled();
  });

  it('rejects planning requests longer than 14 days before contacting the provider', async () => {
    const response = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token()}`)
      .send({ ...plannerInput, endDate: '2099-04-25' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(generateItinerary).not.toHaveBeenCalled();
  });
});