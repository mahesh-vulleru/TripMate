import { z } from 'zod';

export const createTripSchema = z
  .object({
    title: z.string().trim().min(2, 'Trip name must be at least 2 characters').max(80),
    destination: z.string().trim().min(2, 'Destination must be at least 2 characters').max(120),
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

export type CreateTripInput = z.infer<typeof createTripSchema>;
