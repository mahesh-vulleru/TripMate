import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getPackage, listPackages } from './package.controller.js';
import { packageListSchema } from './package.schema.js';

const router = Router();
router.get('/', validate(packageListSchema, 'query'), asyncHandler(listPackages));
router.get('/:slug', asyncHandler(getPackage));
export default router;
