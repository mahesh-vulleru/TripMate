import type { Request, Response } from 'express';
import { Trip } from '../../models/Trip.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { DEMO_USER_TRIPS } from '../demo/demo.data.js';
import type { CreateTripInput } from './trips.schema.js';

function getAuthenticatedUserId(req: Request): string {
  if (!req.user) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  return req.user.sub;
}

function getTripStatus(endDate: string): 'upcoming' | 'completed' {
  return endDate >= new Date().toISOString().slice(0, 10) ? 'upcoming' : 'completed';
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
    status: getTripStatus(trip.endDate),
    createdAt: trip.createdAt,
  };
}

export async function listTrips(req: Request, res: Response): Promise<Response> {
  const userId = getAuthenticatedUserId(req);
  if (req.user?.isDemo) {
    if (req.user.role !== 'user') {
      throw new AppError('Cross-role demo data access is forbidden', 403, 'FORBIDDEN_DEMO_ROLE');
    }

    return sendSuccess(
      res,
      {
        trips: DEMO_USER_TRIPS.map((trip) => ({ ...trip, status: getTripStatus(trip.endDate) })),
        readOnly: true,
      },
      'Demo trips retrieved'
    );
  }

  const trips = await Trip.find({ userId }).sort({ startDate: -1 }).lean();
  return sendSuccess(
    res,
    { trips: trips.map(serializeTrip), readOnly: false },
    'Trips retrieved'
  );
}

export async function createTrip(req: Request, res: Response): Promise<Response> {
  const input = req.body as CreateTripInput;
  const trip = await Trip.create({
    ...input,
    userId: getAuthenticatedUserId(req),
  });

  return sendSuccess(res, { trip: serializeTrip(trip) }, 'Trip created successfully', 201);
}

export async function deleteTrip(req: Request, res: Response): Promise<Response> {
  const trip = await Trip.findOneAndDelete({
    _id: req.params.tripId,
    userId: getAuthenticatedUserId(req),
  });

  if (!trip) {
    throw new AppError('Trip not found', 404, 'TRIP_NOT_FOUND');
  }

  return sendSuccess(res, { id: req.params.tripId }, 'Trip deleted successfully');
}
