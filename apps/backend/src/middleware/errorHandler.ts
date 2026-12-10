import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.code, err.details);
  }

  if (err instanceof multer.MulterError) {
    return sendError(res, err.message, 400, 'UPLOAD_ERROR');
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return sendError(res, 'Database validation failed', 400, 'DB_VALIDATION_ERROR', err.errors);
  }

  if (err instanceof mongoose.Error.CastError) {
    return sendError(res, `Invalid ${err.path}: ${err.value}`, 400, 'INVALID_ID');
  }

  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    return sendError(res, 'Duplicate key error: resource already exists', 409, 'DUPLICATE_KEY');
  }

  const message =
    env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err instanceof Error
        ? err.message
        : 'Unknown error';

  console.error('[Unhandled Error]', err);
  return sendError(res, message, 500, 'INTERNAL_ERROR');
}
