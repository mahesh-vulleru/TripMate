import { Router } from 'express';
import { authenticate, authorize, blockDemoMutations } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createTrip, getTripOverview, listTrips, listUpcomingTrips, planTrip } from './trips.controller.js';
import { generateTripPlanSchema, tripWriteSchema } from './trips.schema.js';

const router = Router();
router.get('/', authenticate, authorize('user', 'admin'), asyncHandler(listTrips));
router.get('/overview', authenticate, authorize('user', 'admin'), asyncHandler(getTripOverview));
router.get('/upcoming', authenticate, authorize('user', 'admin'), asyncHandler(listUpcomingTrips));
router.post('/plan', authenticate, blockDemoMutations, authorize('user', 'admin'), validate(generateTripPlanSchema), asyncHandler(planTrip));
router.post('/', authenticate, blockDemoMutations, authorize('user', 'admin'), validate(tripWriteSchema), asyncHandler(createTrip));
export default router;
