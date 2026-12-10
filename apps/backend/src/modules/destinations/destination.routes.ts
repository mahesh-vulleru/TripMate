import { Router } from 'express';
import { authenticate, blockDemoMutations } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  addToWishlist,
  getDestination,
  getWishlist,
  listDestinations,
  removeFromWishlist,
} from './destination.controller.js';
import { destinationListSchema } from './destination.schema.js';

const router = Router();

router.get('/', validate(destinationListSchema, 'query'), asyncHandler(listDestinations));
router.get('/wishlist', authenticate, asyncHandler(getWishlist));
router.post(
  '/:id/wishlist',
  authenticate,
  blockDemoMutations,
  asyncHandler(addToWishlist)
);
router.delete(
  '/:id/wishlist',
  authenticate,
  blockDemoMutations,
  asyncHandler(removeFromWishlist)
);
router.get('/:slug', asyncHandler(getDestination));

export default router;
