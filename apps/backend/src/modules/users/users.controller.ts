import type { Request, Response } from 'express';
import { User } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import type { CreateUserInput, UpdateUserInput, UserListQuery } from './users.schema.js';

function serializeUser(user: { _id: unknown; id?: string; name: string; email: string; role: string; isActive: boolean; createdAt: Date; updatedAt?: Date; avatarUrl?: string }) {
  return { id: user.id ?? String(user._id), name: user.name, email: user.email, role: user.role, isActive: user.isActive, createdAt: user.createdAt, updatedAt: user.updatedAt, avatarUrl: user.avatarUrl ?? null };
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findUser(id: string) {
  const user = await User.findById(id);
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  return user;
}

function isSelf(req: Request, id: string) {
  return req.user?.sub.toLowerCase() === id.toLowerCase();
}

export async function listUsers(req: Request, res: Response): Promise<Response> {
  const query = req.query as unknown as UserListQuery;
  const filter: Record<string, unknown> = {};
  if (query.role) filter.role = query.role;
  if (query.status) filter.isActive = query.status === 'active';
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;
  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    User.find(filter).select('name email role isActive createdAt updatedAt avatarUrl')
      .sort({ [query.sortBy]: sortDirection, _id: 1 }).skip(skip).limit(query.limit).lean(),
    User.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / query.limit);
  return sendSuccess(res, { items: items.map(serializeUser) }, 'Users retrieved', 200, {
    pagination: { page: query.page, limit: query.limit, total, totalPages, hasMore: query.page < totalPages },
  });
}

export async function createUser(req: Request, res: Response): Promise<Response> {
  const input = req.body as CreateUserInput;
  const existing = await User.exists({ email: input.email });
  if (existing) throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  const user = await User.create(input);
  return sendSuccess(res, { user: serializeUser(user) }, 'User created', 201);
}

export async function getUser(req: Request, res: Response): Promise<Response> {
  const user = await findUser(req.params.id);
  return sendSuccess(res, { user: serializeUser(user) }, 'User retrieved');
}

export async function updateUser(req: Request, res: Response): Promise<Response> {
  const input = req.body as UpdateUserInput;
  if (isSelf(req, req.params.id) && input.role && input.role !== 'admin') {
    throw new AppError('You cannot remove your own administrator role', 400, 'SELF_ROLE_CHANGE');
  }
  const user = await findUser(req.params.id);
  if (input.email && input.email !== user.email && await User.exists({ email: input.email })) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  }
  if (input.name !== undefined) user.name = input.name;
  if (input.email !== undefined) user.email = input.email;
  if (input.role !== undefined) user.role = input.role;
  await user.save();
  return sendSuccess(res, { user: serializeUser(user) }, 'User updated');
}

export async function setUserStatus(req: Request, res: Response): Promise<Response> {
  const { isActive } = req.body as { isActive: boolean };
  if (isSelf(req, req.params.id) && !isActive) {
    throw new AppError('You cannot deactivate your own administrator account', 400, 'SELF_DEACTIVATION');
  }
  const user = await findUser(req.params.id);
  user.isActive = isActive;
  await user.save();
  return sendSuccess(res, { user: serializeUser(user) }, `User ${isActive ? 'activated' : 'deactivated'}`);
}

export async function deleteUser(req: Request, res: Response): Promise<Response> {
  if (isSelf(req, req.params.id)) {
    throw new AppError('You cannot delete your own administrator account', 400, 'SELF_DELETION');
  }
  const user = await User.findByIdAndDelete(req.params.id).select('name email role isActive createdAt');
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  return sendSuccess(res, { user: serializeUser(user) }, 'User deleted');
}
