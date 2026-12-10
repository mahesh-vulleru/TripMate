import type { Request, Response } from 'express';
import { Trip } from '../../models/Trip.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { DEMO_USER_TRIPS } from '../demo/demo.data.js';
import type { CreateTripInput } from './trips.schema.js';

interface TripOverviewItem {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'completed';
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function createOverview(trips: Omit<TripOverviewItem, 'status'>[]) {
  const today = dateOnly(new Date());
  const tripsWithStatus: TripOverviewItem[] = trips.map((trip) => ({
    ...trip,
    status: trip.endDate >= today ? 'upcoming' : 'completed',
  }));
  const upcomingTrips = tripsWithStatus.filter((trip) => trip.status === 'upcoming');
  const completedTrips = tripsWithStatus.filter((trip) => trip.status === 'completed');
  const nextDeparture = upcomingTrips.find((trip) => trip.startDate >= today)?.startDate ?? null;

  return {
    trips: tripsWithStatus,
    stats: {
      totalTrips: tripsWithStatus.length,
      upcomingTrips: upcomingTrips.length,
      completedTrips: completedTrips.length,
      destinations: new Set(tripsWithStatus.map((trip) => trip.destination.toLowerCase())).size,
    },
    nextDeparture,
  };
}

export async function getTripOverview(req: Request, res: Response): Promise<Response> {
  if (!req.user) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  if (req.user.isDemo) {
    if (req.user.role !== 'user') {
      throw new AppError('Cross-role demo data access is forbidden', 403, 'FORBIDDEN_DEMO_ROLE');
    }

    const trips = DEMO_USER_TRIPS.map(({ id, title, destination, startDate, endDate }) => ({
      id,
      title,
      destination,
      startDate,
      endDate,
    }));
    return sendSuccess(res, { ...createOverview(trips), readOnly: true }, 'Trip overview retrieved');
  }

  const trips = await Trip.find({ userId: req.user.sub }).sort({ startDate: 1 }).lean();
  const overview = createOverview(
    trips.map((trip) => ({
      id: trip._id.toString(),
      title: trip.title,
      destination: trip.destination,
      startDate: dateOnly(trip.startDate),
      endDate: dateOnly(trip.endDate),
    }))
  );

  return sendSuccess(res, { ...overview, readOnly: false }, 'Trip overview retrieved');
}

export async function createTrip(req: Request, res: Response): Promise<Response> {
  if (!req.user) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }

  const input = req.body as CreateTripInput;
  const trip = await Trip.create({
    ...input,
    startDate: new Date(`${input.startDate}T00:00:00.000Z`),
    endDate: new Date(`${input.endDate}T00:00:00.000Z`),
    userId: req.user.sub,
  });

  return sendSuccess(
    res,
    {
      trip: {
        id: trip.id,
        title: trip.title,
        destination: trip.destination,
        startDate: dateOnly(trip.startDate),
        endDate: dateOnly(trip.endDate),
      },
    },
    'Trip created successfully',
    201
  );
}
