import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getContentOverview, getContentArticles } from './content.controller.js';

const router = Router();

router.get(
  '/overview',
  authenticate,
  authorize('content_manager'),
  asyncHandler(getContentOverview)
);

router.get(
  '/articles',
  authenticate,
  authorize('content_manager'),
  asyncHandler(getContentArticles)
);

export default router;