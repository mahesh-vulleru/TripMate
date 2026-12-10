import { Router } from 'express';
import { authenticate, authorize, blockDemoMutations } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { listTrips, planTrip, saveTrip } from './trips.controller.js';
import { generateTripPlanSchema, saveTripSchema } from './trips.schema.js';

const router = Router();

router.get('/', authenticate, authorize('user', 'admin'), asyncHandler(listTrips));
router.post(
  '/plan',
  authenticate,
  blockDemoMutations,
  authorize('user', 'admin'),
  validate(generateTripPlanSchema),
  asyncHandler(planTrip)
);
router.post(
  '/',
  authenticate,
  blockDemoMutations,
  authorize('user', 'admin'),
  validate(saveTripSchema),
  asyncHandler(saveTrip)
);

export default router;
