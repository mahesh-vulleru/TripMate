import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app.js';
import { signAuthToken } from '../../middleware/auth.js';
import { Trip } from '../../models/Trip.js';

const app = createApp();
const userId = '507f1f77bcf86cd799439011';
const token = signAuthToken({ sub: userId, email: 'traveler@example.com', role: 'user' });

afterEach(() => vi.restoreAllMocks());

describe('Trip overview API', () => {
  it('returns trips and overview statistics for the signed-in traveler', async () => {
    const trips = [
      { _id: new mongoose.Types.ObjectId(), title: 'Future trip', destination: 'Kyoto', startDate: '2099-04-10', endDate: '2099-04-15' },
      { _id: new mongoose.Types.ObjectId(), title: 'Past trip', destination: 'Kyoto', startDate: '2020-04-10', endDate: '2020-04-15' },
    ];
    const lean = vi.fn().mockResolvedValue(trips);
    const sort = vi.fn().mockReturnValue({ lean });
    vi.spyOn(Trip, 'find').mockReturnValue({ sort } as unknown as ReturnType<typeof Trip.find>);

    const response = await request(app).get('/api/v1/trips/overview').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.stats).toEqual({ totalTrips: 2, upcomingTrips: 1, completedTrips: 1, destinations: 1 });
    expect(response.body.data.nextDeparture).toBe('2099-04-10');
    expect(response.body.data.readOnly).toBe(false);
    expect(Trip.find).toHaveBeenCalledWith({ userId });
  });

  it('serves isolated overview data to the user demo and rejects other demo roles', async () => {
    const demoToken = signAuthToken({ sub: 'demo-user', email: 'demo@tripmate.test', role: 'user', isDemo: true });
    const adminToken = signAuthToken({ sub: 'demo-admin', email: 'admin@tripmate.test', role: 'admin', isDemo: true });
    const demo = await request(app).get('/api/v1/trips/overview').set('Authorization', `Bearer ${demoToken}`);
    const forbidden = await request(app).get('/api/v1/trips/overview').set('Authorization', `Bearer ${adminToken}`);
    expect(demo.status).toBe(200);
    expect(demo.body.data.readOnly).toBe(true);
    expect(demo.body.data.trips).toHaveLength(2);
    expect(forbidden.status).toBe(403);
  });
});
