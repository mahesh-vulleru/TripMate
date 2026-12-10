import { z } from 'zod';

const itineraryDaySchema = z.object({
  date: z.string().date(),
  title: z.string().trim().min(2).max(100),
  activities: z.array(z.string().trim().min(3).max(180)).min(2).max(6),
});

const tripInputSchema = z.object({
  destination: z.string().trim().min(2).max(120),
  startDate: z.string().date(),
  endDate: z.string().date(),
  interests: z.array(z.string().trim().min(2).max(40)).min(1).max(8),
  pace: z.enum(['relaxed', 'balanced', 'packed']),
  budget: z.enum(['budget', 'moderate', 'premium']),
  travelers: z.number().int().min(1).max(12),
});

function getTripDates(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const date = new Date(`${startDate}T00:00:00.000Z`);
  const lastDate = new Date(`${endDate}T00:00:00.000Z`);

  while (date <= lastDate) {
    dates.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 1);
  }

  return dates;
}

function validateTripDates(
  trip: { startDate: string; endDate: string },
  context: z.RefinementCtx
): void {
  if (trip.startDate < new Date().toISOString().slice(0, 10)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['startDate'],
      message: 'Start date must be today or later',
    });
  }

  if (getTripDates(trip.startDate, trip.endDate).length > 14) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endDate'],
      message: 'AI itineraries can cover up to 14 days',
    });
  }
}

export const generateTripPlanSchema = tripInputSchema.superRefine((trip, context) => {
  if (trip.endDate < trip.startDate) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endDate'],
      message: 'End date must be on or after the start date',
    });
    return;
  }

  validateTripDates(trip, context);
});

export const generatedItinerarySchema = z.object({
  summary: z.string().trim().min(20).max(600),
  days: z.array(itineraryDaySchema).min(1).max(14),
});

export const saveTripSchema = tripInputSchema
  .extend({
    summary: z.string().trim().min(20).max(600),
    days: z.array(itineraryDaySchema).min(1).max(14),
  })
  .superRefine((trip, context) => {
    if (trip.endDate < trip.startDate) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date must be on or after the start date',
      });
      return;
    }

    validateTripDates(trip, context);

    const dates = getTripDates(trip.startDate, trip.endDate);

    if (trip.days.length !== dates.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['days'],
        message: 'The itinerary must include exactly one day for each trip date',
      });
      return;
    }

    trip.days.forEach((day, index) => {
      if (day.date !== dates[index]) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['days', index, 'date'],
          message: 'Itinerary dates must match the trip date range',
        });
      }
    });
  });

export const createTripSchema = z
  .object({
    title: z.string().trim().min(2, 'Trip name must be at least 2 characters').max(80),
    destination: z
      .string()
      .trim()
      .min(2, 'Destination must be at least 2 characters')
      .max(120),
    startDate: z.string().date('A valid start date is required'),
    endDate: z.string().date('A valid end date is required'),
  })
  .superRefine((trip, context) => {
    if (trip.startDate < new Date().toISOString().slice(0, 10)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['startDate'],
        message: 'Upcoming trips must start today or later',
      });
    }

    if (trip.endDate < trip.startDate) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date must be on or after the start date',
      });
    }
  });

export const tripIdSchema = z.object({
  tripId: z.string().regex(/^[a-f\d]{24}$/i, 'A valid trip ID is required'),
});

export const tripWriteSchema = z.union([saveTripSchema, createTripSchema]);

export type CreateTripInput = z.infer<typeof createTripSchema>;
export type GenerateTripPlanInput = z.infer<typeof generateTripPlanSchema>;
export type SaveTripInput = z.infer<typeof saveTripSchema>;
export type GeneratedItinerary = z.infer<typeof generatedItinerarySchema>;