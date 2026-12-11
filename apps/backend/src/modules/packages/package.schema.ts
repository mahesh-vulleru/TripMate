import { z } from 'zod';
import { DESTINATION_CATEGORIES } from '../../models/Destination.js';

export const packageListSchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(DESTINATION_CATEGORIES).optional(),
  minPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  maxPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  sort: z.enum(['featured', 'price-low', 'price-high', 'duration']).default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
}).refine((query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice, {
  message: 'Minimum price must not exceed maximum price',
  path: ['maxPrice'],
});

export type PackageListQuery = z.infer<typeof packageListSchema>;
