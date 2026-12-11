import { z } from 'zod';
import {
  DESTINATION_BUDGETS,
  DESTINATION_CATEGORIES,
  DESTINATION_TYPES,
} from '../../models/Destination.js';

export const destinationListSchema = z.object({
  search: z.string().trim().max(100).optional(),
  country: z.string().trim().max(80).optional(),
  location: z.string().trim().max(80).optional(),
  featured: z.enum(['true', 'false']).optional(),
  category: z.enum(DESTINATION_CATEGORIES).optional(),
  budget: z.enum(DESTINATION_BUDGETS).optional(),
  type: z.enum(DESTINATION_TYPES).optional(),
  sort: z.enum(['popularity', 'price-low', 'price-high', 'rating']).default('popularity'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(6),
});

export type DestinationListQuery = z.infer<typeof destinationListSchema>;
