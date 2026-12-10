import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { UserRole } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  isDemo?: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

export function signAuthToken(
  payload: AuthTokenPayload,
  expiresIn?: jwt.SignOptions['expiresIn']
): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: expiresIn ?? (env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn']),
  });
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new AppError('Authentication token missing', 401, 'UNAUTHORIZED'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    req.user = decoded;
    next();
  } catch {
    next(new AppError('Invalid or expired authentication token', 401, 'INVALID_TOKEN'));
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('Insufficient permissions for this resource', 403, 'FORBIDDEN'));
      return;
    }

    next();
  };
}

export function blockDemoMutations(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.isDemo && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    next(
      new AppError(
        'Demo sessions are read-only and cannot modify production data',
        403,
        'DEMO_READ_ONLY'
      )
    );
    return;
  }
  next();
}
