import { z } from 'zod';

export const createTripSchema = z
  .object({
    title: z.string().trim().min(2, 'Trip name must be at least 2 characters').max(80),
    destination: z.string().trim().min(2, 'Destination must be at least 2 characters').max(120),
    startDate: z.string().date('A valid start date is required'),
    endDate: z.string().date('A valid end date is required'),
  })
  .refine((trip) => trip.endDate >= trip.startDate, {
    path: ['endDate'],
    message: 'End date must be on or after the start date',
  });

export const tripIdSchema = z.object({
  tripId: z.string().regex(/^[a-f\d]{24}$/i, 'A valid trip ID is required'),
});

export type CreateTripInput = z.infer<typeof createTripSchema>;
