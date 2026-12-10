import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { DEMO_ROLES, type DemoLoginInput } from '../auth/auth.schema.js';
import { DEMO_SAMPLE_DATA } from './demo.data.js';

const router = Router();

router.get('/:role', authenticate, (req, res) => {
  const role = req.params.role as DemoLoginInput['role'];

  if (!DEMO_ROLES.includes(role)) {
    throw new AppError(`Unknown demo dashboard role: ${role}`, 404, 'INVALID_DEMO_ROLE');
  }

  if (req.user?.role !== role) {
    throw new AppError(
      'Cross-role demo data access is forbidden',
      403,
      'FORBIDDEN_DEMO_ROLE'
    );
  }

  return sendSuccess(
    res,
    {
      role,
      readOnly: true,
      sampleData: DEMO_SAMPLE_DATA[role],
    },
    'Demo sample data retrieved'
  );
});

export default router;
