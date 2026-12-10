import { Router } from 'express';
import { getDatabaseStatus } from '../../config/database.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

router.get('/', (_req, res) => {
  return sendSuccess(
    res,
    {
      status: 'ok',
      service: 'tripmate-backend',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    },
    'Service is healthy'
  );
});

export default router;
