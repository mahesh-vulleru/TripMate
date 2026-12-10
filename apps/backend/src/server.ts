import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { seedDestinations } from './modules/destinations/destination.seed.js';
import { seedTravelPackages } from './modules/packages/package.seed.js';

async function bootstrap() {
  await connectDatabase();
  await seedDestinations();
  await seedTravelPackages();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.info(`[API] TripMate backend running on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.info(`[API] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('[API] Failed to start server:', error);
  process.exit(1);
});
