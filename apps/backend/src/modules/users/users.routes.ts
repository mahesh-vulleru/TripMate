import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { createUser, deleteUser, getUser, listUsers, setUserStatus, updateUser } from './users.controller.js';
import { createUserSchema, updateUserSchema, userIdSchema, userListSchema, userStatusSchema } from './users.schema.js';

const router = Router();
router.use(authenticate, authorize('admin'));
router.get('/', validate(userListSchema, 'query'), asyncHandler(listUsers));
router.post('/', validate(createUserSchema), asyncHandler(createUser));
router.get('/:id', validate(userIdSchema, 'params'), asyncHandler(getUser));
router.patch('/:id/status', validate(userIdSchema, 'params'), validate(userStatusSchema), asyncHandler(setUserStatus));
router.patch('/:id', validate(userIdSchema, 'params'), validate(updateUserSchema), asyncHandler(updateUser));
router.delete('/:id', validate(userIdSchema, 'params'), asyncHandler(deleteUser));
export default router;
