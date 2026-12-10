import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { Trip } from '../../models/Trip.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { generateItinerary } from './aiPlanner.service.js';
import type { GenerateTripPlanInput, SaveTripInput } from './trips.schema.js';

function getAuthenticatedUserId(req: Request): string {
  if (!req.user) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  return req.user.sub;
}

function serializeTrip(trip: {
  id?: string;
  _id?: { toString(): string };
  destination: string;
  startDate: string;
  endDate: string;
  interests: string[];
  pace: string;
  budget: string;
  travelers: number;
  summary: string;
  days: { date: string; title: string; activities: string[] }[];
  createdAt?: Date;
}) {
  return {
    id: trip.id ?? trip._id?.toString(),
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    interests: trip.interests,
    pace: trip.pace,
    budget: trip.budget,
    travelers: trip.travelers,
    summary: trip.summary,
    days: trip.days,
    createdAt: trip.createdAt,
  };
}

export async function listTrips(req: Request, res: Response): Promise<Response> {
  const userId = getAuthenticatedUserId(req);
  if (req.user?.isDemo) {
    return sendSuccess(res, { trips: [] }, 'Saved trips retrieved');
  }

  const trips = await Trip.find({ userId }).sort({ createdAt: -1 }).lean();
  return sendSuccess(
    res,
    { trips: trips.map((trip) => serializeTrip(trip)) },
    'Saved trips retrieved'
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

export async function saveTrip(req: Request, res: Response): Promise<Response> {
  const input = req.body as SaveTripInput;
  const trip = await Trip.create({
    ...input,
    userId: getAuthenticatedUserId(req),
  });

  return sendSuccess(res, { trip: serializeTrip(trip) }, 'Trip saved successfully', 201);
}
