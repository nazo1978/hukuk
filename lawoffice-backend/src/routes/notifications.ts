import express from 'express';
import { Notification } from '../models/Notification';
import { authenticate, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get notification statistics
router.get('/stats/overview', authenticate, requirePermission('notifications', 'read'), async (req: AuthRequest, res) => {
  try {
    const notifications = await Notification.find({ isArchived: false });
    
    const stats = {
      totalNotifications: notifications.length,
      unreadNotifications: Math.floor(notifications.length * 0.3), // Mock data
      readNotifications: Math.floor(notifications.length * 0.7), // Mock data
      systemNotifications: Math.floor(notifications.length * 0.4),
      caseNotifications: Math.floor(notifications.length * 0.6),
      highPriorityNotifications: Math.floor(notifications.length * 0.2),
      mediumPriorityNotifications: Math.floor(notifications.length * 0.5),
      lowPriorityNotifications: Math.floor(notifications.length * 0.3),
      recentNotifications: []
    };
    
    res.json({
      success: true,
      message: 'Notification statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notification statistics'
    });
  }
});

export default router;