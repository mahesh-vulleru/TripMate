import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { User } from '../../models/User.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

router.get(
  '/overview',
  authenticate,
  authorize('admin'),
  asyncHandler(async (_req, res) => {
    const [totalUsers, activeUsers, recentUsers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    return sendSuccess(res, {
      users: { total: totalUsers, active: activeUsers, recent: recentUsers },
      bookings: null,
      revenue: null,
      activeTrips: null,
      pendingBookings: null,
      completedBookings: null,
      popularDestinations: null,
      bookingTrend: null,
      revenueTrend: null,
    }, 'Admin overview loaded');
  })
);

export default router;
