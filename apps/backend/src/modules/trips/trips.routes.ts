import { Router } from 'express';
import { authenticate, authorize, blockDemoMutations } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createTrip, deleteTrip, listTrips } from './trips.controller.js';
import { createTripSchema, tripIdSchema } from './trips.schema.js';

const router = Router();

router.get('/', authenticate, authorize('user', 'admin'), asyncHandler(listTrips));
router.post(
  '/',
  authenticate,
  blockDemoMutations,
  authorize('user', 'admin'),
  validate(createTripSchema),
  asyncHandler(createTrip)
);
router.delete(
  '/:tripId',
  authenticate,
  blockDemoMutations,
  authorize('user', 'admin'),
  validate(tripIdSchema, 'params'),
  asyncHandler(deleteTrip)
);

export default router;
