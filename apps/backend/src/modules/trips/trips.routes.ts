import { Router } from 'express';
import { authenticate, authorize, blockDemoMutations } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createTrip, getTripOverview } from './trips.controller.js';
import { createTripSchema } from './trips.schema.js';

const router = Router();

router.get('/overview', authenticate, authorize('user', 'admin'), asyncHandler(getTripOverview));
router.post(
  '/',
  authenticate,
  blockDemoMutations,
  authorize('user', 'admin'),
  validate(createTripSchema),
  asyncHandler(createTrip)
);

export default router;
