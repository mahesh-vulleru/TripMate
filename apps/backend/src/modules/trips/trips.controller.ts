import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { Trip } from '../../models/Trip.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { DEMO_USER_TRIPS } from '../demo/demo.data.js';
import { generateItinerary } from './aiPlanner.service.js';
import type {
  CreateTripInput,
  GenerateTripPlanInput,
  SaveTripInput,
} from './trips.schema.js';

interface TripSummary {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'completed';
}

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
  id?: string;
  _id?: { toString(): string };
  title?: string;
  destination: string;
  startDate: string;
  endDate: string;
  interests?: string[];
  pace?: string;
  budget?: string;
  travelers?: number;
  summary?: string;
  days?: { date: string; title: string; activities: string[] }[];
  createdAt?: Date;
}) {
  return {
    id: trip.id ?? trip._id?.toString() ?? '',
    title: trip.title ?? trip.destination,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    ...(trip.interests ? { interests: trip.interests } : {}),
    ...(trip.pace ? { pace: trip.pace } : {}),
    ...(trip.budget ? { budget: trip.budget } : {}),
    ...(trip.travelers !== undefined ? { travelers: trip.travelers } : {}),
    ...(trip.summary ? { summary: trip.summary } : {}),
    ...(trip.days ? { days: trip.days } : {}),
    ...(trip.createdAt ? { createdAt: trip.createdAt } : {}),
    status: getTripStatus(trip.endDate),
  };
}

function createOverview(trips: Omit<TripSummary, 'status'>[]) {
  const today = new Date().toISOString().slice(0, 10);
  const tripsWithStatus: TripSummary[] = trips.map((trip) => ({
    ...trip,
    status: getTripStatus(trip.endDate),
  }));
  const upcoming = tripsWithStatus.filter((trip) => trip.status === 'upcoming');

  return {
    trips: tripsWithStatus,
    stats: {
      totalTrips: tripsWithStatus.length,
      upcomingTrips: upcoming.length,
      completedTrips: tripsWithStatus.length - upcoming.length,
      destinations: new Set(
        tripsWithStatus.map((trip) => trip.destination.toLowerCase())
      ).size,
    },
    nextDeparture: upcoming.find((trip) => trip.startDate >= today)?.startDate ?? null,
  };
}

function demoOverviewTrips(): Omit<TripSummary, 'status'>[] {
  return DEMO_USER_TRIPS.map(({ id, title, destination, startDate, endDate }) => ({
    id,
    title,
    destination,
    startDate,
    endDate,
  }));
}

function assertDemoUser(req: Request): void {
  if (req.user?.isDemo && req.user.role !== 'user') {
    throw new AppError(
      'Cross-role demo data access is forbidden',
      403,
      'FORBIDDEN_DEMO_ROLE'
    );
  }
}

export async function getTripOverview(req: Request, res: Response): Promise<Response> {
  const userId = getAuthenticatedUserId(req);
  assertDemoUser(req);

  const trips = req.user?.isDemo
    ? demoOverviewTrips()
    : (await Trip.find({ userId }).sort({ startDate: 1 }).lean()).map((trip) => ({
        id: String(trip._id),
        title: trip.title ?? trip.destination,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
      }));

  return sendSuccess(
    res,
    {
      ...createOverview(trips),
      readOnly: Boolean(req.user?.isDemo),
    },
    'Trip overview retrieved'
  );
}

export async function listUpcomingTrips(req: Request, res: Response): Promise<Response> {
  const userId = getAuthenticatedUserId(req);
  assertDemoUser(req);

  const today = new Date().toISOString().slice(0, 10);

  if (req.user?.isDemo) {
    const trips = DEMO_USER_TRIPS.filter((trip) => trip.startDate >= today)
      .sort((left, right) => left.startDate.localeCompare(right.startDate))
      .slice(0, 3)
      .map((trip) => ({
        ...trip,
        status: 'upcoming' as const,
      }));

    return sendSuccess(res, { trips, readOnly: true }, 'Demo upcoming trips retrieved');
  }

  const trips = await Trip.find({
    userId,
    startDate: { $gte: today },
  })
    .sort({ startDate: 1 })
    .limit(3)
    .lean();

  return sendSuccess(
    res,
    { trips: trips.map(serializeTrip), readOnly: false },
    'Upcoming trips retrieved'
  );
}

export async function listTrips(req: Request, res: Response): Promise<Response> {
  const userId = getAuthenticatedUserId(req);
  assertDemoUser(req);

  if (req.user?.isDemo) {
    const trips = DEMO_USER_TRIPS.map((trip) => ({
      ...trip,
      status: getTripStatus(trip.endDate),
    }));

    return sendSuccess(res, { trips, readOnly: true }, 'Demo trips retrieved');
  }

  const trips = await Trip.find({ userId }).sort({ startDate: -1 }).lean();

  return sendSuccess(
    res,
    {
      trips: trips.map(serializeTrip),
      readOnly: false,
    },
    'Trips retrieved'
  );
}

export async function planTrip(req: Request, res: Response): Promise<Response> {
  const input = req.body as GenerateTripPlanInput;
  const itinerary = await generateItinerary(input, {
    apiKey: env.AI_API_KEY,
    baseUrl: env.AI_BASE_URL,
    model: env.AI_MODEL,
  });

  return sendSuccess(res, { itinerary }, 'AI itinerary generated');
}

export async function createTrip(req: Request, res: Response): Promise<Response> {
  const input = req.body as CreateTripInput | SaveTripInput;
  const userId = getAuthenticatedUserId(req);
  const isItinerary = 'days' in input;

  const trip = await Trip.create({
    ...input,
    ...(isItinerary ? {} : { title: input.title }),
    userId,
  });

  return sendSuccess(
    res,
    { trip: serializeTrip(trip) },
    isItinerary ? 'Trip saved successfully' : 'Trip created successfully',
    201
  );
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