import { z } from 'zod';

export const USER_ROLES = ['user', 'partner', 'admin', 'hotel_partner', 'transport_partner', 'travel_agent', 'customer_support', 'content_manager'] as const;

export const userListSchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(['active', 'inactive']).optional(),
  sortBy: z.enum(['name', 'email', 'role', 'createdAt', 'isActive']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const userIdSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID') });

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(128),
  role: z.enum(USER_ROLES).default('user'),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(254).toLowerCase().optional(),
  role: z.enum(USER_ROLES).optional(),
}).refine((value) => Object.keys(value).length > 0, 'At least one field must be provided');

export const userStatusSchema = z.object({ isActive: z.boolean() });

export type UserListQuery = z.infer<typeof userListSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
