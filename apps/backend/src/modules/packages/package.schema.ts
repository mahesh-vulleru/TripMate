import { z } from 'zod';
import { DESTINATION_CATEGORIES } from '../../models/Destination.js';

export const packageListSchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(DESTINATION_CATEGORIES).optional(),
  sort: z.enum(['featured', 'price-low', 'price-high', 'duration']).default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
});

export type PackageListQuery = z.infer<typeof packageListSchema>;
