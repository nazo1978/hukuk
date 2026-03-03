import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Placeholder for dashboard routes - will be implemented later
router.get('/stats', authenticate, async (req: AuthRequest, res) => {
  res.json({
    success: true,
    message: 'Dashboard stats - coming soon',
    data: {
      totalClients: 0,
      totalCases: 0,
      pendingTasks: 0,
      upcomingHearings: 0
    }
  });
});

export default router;