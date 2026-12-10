import mongoose from 'mongoose';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../utils/AppError.js';

const { findTrips, createTrip, generateItinerary } = vi.hoisted(() => ({
  findTrips: vi.fn(),
  createTrip: vi.fn(),
  generateItinerary: vi.fn(),
}));

vi.mock('../../models/Trip.js', () => ({
  Trip: {
    find: findTrips,
    create: createTrip,
  },
}));

vi.mock('./aiPlanner.service.js', () => ({
  generateItinerary,
}));

import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';

const app = createApp();
const userId = '507f1f77bcf86cd799439011';
const tripInput = {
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

function token(isDemo = false): string {
  return signAuthToken({
    sub: isDemo ? 'demo-user' : userId,
    email: 'traveler@tripmate.dev',
    role: 'user',
    ...(isDemo ? { isDemo: true } : {}),
  });
}

describe('AI Trip Planner API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists only the authenticated user’s saved plans', async () => {
    const savedTrip = {
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439012'),
      ...tripInput,
      ...itinerary,
      createdAt: new Date('2099-03-01T00:00:00.000Z'),
    };
    const lean = vi.fn().mockResolvedValue([savedTrip]);
    const sort = vi.fn().mockReturnValue({ lean });
    findTrips.mockReturnValue({ sort });

    const response = await request(app)
      .get('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`);

    expect(response.status).toBe(200);
    expect(response.body.data.trips).toHaveLength(1);
    expect(response.body.data.trips[0].destination).toBe('Kyoto, Japan');
    expect(findTrips).toHaveBeenCalledWith({ userId });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  it('requires authentication to list saved plans', async () => {
    const response = await request(app).get('/api/v1/trips');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('UNAUTHORIZED');
    expect(findTrips).not.toHaveBeenCalled();
  });

  it('generates a plan using validated trip preferences', async () => {
    generateItinerary.mockResolvedValue(itinerary);

    const response = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token()}`)
      .send(tripInput);

    expect(response.status).toBe(200);
    expect(response.body.data.itinerary).toEqual(itinerary);
    expect(generateItinerary).toHaveBeenCalledWith(
      { ...tripInput, interests: ['temples', 'local food'] },
      expect.objectContaining({ model: 'gpt-4o-mini' })
    );
  });

  it('returns a clear configuration error when the AI provider is not set up', async () => {
    generateItinerary.mockRejectedValue(
      new AppError('AI Trip Planner is not configured.', 503, 'AI_NOT_CONFIGURED')
    );

    const response = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token()}`)
      .send(tripInput);

    expect(response.status).toBe(503);
    expect(response.body.code).toBe('AI_NOT_CONFIGURED');
    expect(response.body.message).toMatch(/AI Trip Planner is not configured/);
  });

  it('saves a validated plan under the authenticated account', async () => {
    createTrip.mockResolvedValue({
      id: '507f1f77bcf86cd799439012',
      ...tripInput,
      ...itinerary,
      createdAt: new Date('2099-03-01T00:00:00.000Z'),
    });

    const response = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({ ...tripInput, ...itinerary });

    expect(response.status).toBe(201);
    expect(response.body.data.trip.id).toBe('507f1f77bcf86cd799439012');
    expect(createTrip).toHaveBeenCalledWith({
      ...tripInput,
      ...itinerary,
      userId,
    });
  });

  it('rejects mismatched itinerary dates and demo planner requests', async () => {
    const invalidResponse = await request(app)
      .post('/api/v1/trips')
      .set('Authorization', `Bearer ${token()}`)
      .send({
        ...tripInput,
        ...itinerary,
        days: itinerary.days.map((day) => ({ ...day, date: '2099-04-12' })),
      });
    const demoResponse = await request(app)
      .post('/api/v1/trips/plan')
      .set('Authorization', `Bearer ${token(true)}`)
      .send(tripInput);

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
      .send({ ...tripInput, endDate: '2099-04-25' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(generateItinerary).not.toHaveBeenCalled();
  });
});
