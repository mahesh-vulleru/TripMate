import type { Request, Response } from 'express';
import { Trip } from '../../models/Trip.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { DEMO_USER_TRIPS } from '../demo/demo.data.js';
import type { CreateTripInput } from './trips.schema.js';

function getUserId(req: Request): string {
  if (!req.user) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  return req.user.sub;
}

function serializeTrip(trip: {
  _id?: unknown;
  id?: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  createdAt?: Date;
}) {
  return {
    id: trip.id ?? String(trip._id),
    title: trip.title,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    status: 'upcoming' as const,
    createdAt: trip.createdAt,
  };
}

export async function listUpcomingTrips(req: Request, res: Response): Promise<Response> {
  const userId = getUserId(req);
  const today = new Date().toISOString().slice(0, 10);

  if (req.user?.isDemo) {
    if (req.user.role !== 'user') {
      throw new AppError('Cross-role demo data access is forbidden', 403, 'FORBIDDEN_DEMO_ROLE');
    }

    const trips = DEMO_USER_TRIPS.filter((trip) => trip.startDate >= today)
      .sort((left, right) => left.startDate.localeCompare(right.startDate))
      .slice(0, 3)
      .map((trip) => ({ ...trip, status: 'upcoming' as const }));

    return sendSuccess(res, { trips, readOnly: true }, 'Demo upcoming trips retrieved');
  }

  const trips = await Trip.find({ userId, startDate: { $gte: today } })
    .sort({ startDate: 1 })
    .limit(3)
    .lean();

  return sendSuccess(
    res,
    { trips: trips.map(serializeTrip), readOnly: false },
    'Upcoming trips retrieved'
  );
}

export async function createTrip(req: Request, res: Response): Promise<Response> {
  const input = req.body as CreateTripInput;
  const trip = await Trip.create({
    ...input,
    userId: getUserId(req),
  });

  return sendSuccess(res, { trip: serializeTrip(trip) }, 'Trip created successfully', 201);
}
