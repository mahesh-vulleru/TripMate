import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { signAuthToken } from '../../middleware/auth.js';
import { User } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import type { DemoLoginInput, LoginInput, RegisterInput } from './auth.schema.js';

function sanitizeUser(user: {
  id?: string;
  _id: unknown;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
}) {
  return {
    id: user.id ?? String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl ?? null,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function register(req: Request, res: Response): Promise<Response> {
  const { name, email, password, role } = req.body as RegisterInput;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');
  }

  const user = await User.create({ name, email, password, role });
  const token = signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  return sendSuccess(
    res,
    { user: sanitizeUser(user), token },
    'Registration successful',
    201
  );
}

export async function login(req: Request, res: Response): Promise<Response> {
  const { email, password } = req.body as LoginInput;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403, 'ACCOUNT_DISABLED');
  }

  const token = signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  return sendSuccess(res, { user: sanitizeUser(user), token }, 'Login successful');
}

export async function logout(_req: Request, res: Response): Promise<Response> {
  return sendSuccess(res, null, 'Logged out successfully');
}

const DEMO_IDENTITIES: Record<DemoLoginInput['role'], { name: string; email: string }> = {
  user: { name: 'Demo Traveler', email: 'demo.traveler@tripmate.demo' },
  admin: { name: 'Demo Admin', email: 'demo.admin@tripmate.demo' },
  hotel_partner: { name: 'Demo Hotel Partner', email: 'demo.hotel@tripmate.demo' },
  transport_partner: { name: 'Demo Transport Partner', email: 'demo.transport@tripmate.demo' },
  travel_agent: { name: 'Demo Travel Agent', email: 'demo.agent@tripmate.demo' },
  customer_support: { name: 'Demo Support Lead', email: 'demo.support@tripmate.demo' },
  content_manager: { name: 'Demo Content Manager', email: 'demo.content@tripmate.demo' },
};

export async function demoLogin(req: Request, res: Response): Promise<Response> {
  if (!env.ENABLE_DEMO_MODE) {
    throw new AppError('Demo mode is disabled in this environment', 403, 'DEMO_DISABLED');
  }

  const { role } = req.body as DemoLoginInput;
  const identity = DEMO_IDENTITIES[role];

  const token = signAuthToken(
    {
      sub: `demo-${role}`,
      email: identity.email,
      role,
      isDemo: true,
    },
    '2h'
  );

  return sendSuccess(
    res,
    {
      user: {
        id: `demo-${role}`,
        name: identity.name,
        email: identity.email,
        role,
        avatarUrl: null,
        isActive: true,
        isDemo: true,
        createdAt: new Date().toISOString(),
      },
      token,
    },
    'Demo session started'
  );
}

export async function getMe(req: Request, res: Response): Promise<Response> {
  if (req.user?.isDemo) {
    const role = req.user.role as DemoLoginInput['role'];
    const identity = DEMO_IDENTITIES[role] ?? {
      name: 'Demo User',
      email: req.user.email,
    };
    return sendSuccess(
      res,
      {
        user: {
          id: req.user.sub,
          name: identity.name,
          email: identity.email,
          role: req.user.role,
          avatarUrl: null,
          isActive: true,
          isDemo: true,
          createdAt: new Date().toISOString(),
        },
      },
      'Demo session retrieved'
    );
  }

  const user = await User.findById(req.user?.sub);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return sendSuccess(res, { user: sanitizeUser(user) }, 'Authenticated user retrieved');
}
