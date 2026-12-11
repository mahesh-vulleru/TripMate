import path from 'node:path';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import contentRoutes from './modules/content/content.routes.js';
import demoRoutes from './modules/demo/demo.routes.js';
import destinationRoutes from './modules/destinations/destination.routes.js';
import healthRoutes from './modules/health/health.routes.js';
import packageRoutes from './modules/packages/package.routes.js';
import tripRoutes from './modules/trips/trips.routes.js';
import uploadRoutes from './modules/uploads/upload.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()), credentials: true }));
  if (env.NODE_ENV !== 'test') app.use(morgan('dev'));
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use('/uploads', express.static(path.resolve(process.cwd(), env.UPLOAD_DIR)));
  app.use('/api/v1/health', healthRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/content', contentRoutes);
  app.use('/api/v1/demo', demoRoutes);
  app.use('/api/v1/destinations', destinationRoutes);
  app.use('/api/v1/packages', packageRoutes);
  app.use('/api/v1/trips', tripRoutes);
  app.use('/api/v1/uploads', uploadRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}