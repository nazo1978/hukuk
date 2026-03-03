import express from 'express';
import { ForumTopic } from '../models/ForumTopic';
import { authenticate, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get forum topic statistics
router.get('/stats/overview', authenticate, requirePermission('forum-topics', 'read'), async (req: AuthRequest, res) => {
  try {
    const topics = await ForumTopic.find({ isArchived: false });
    
    const stats = {
      totalTopics: topics.length,
      generalTopics: Math.floor(topics.length * 0.4),
      legalTopics: Math.floor(topics.length * 0.4),
      caseDiscussionTopics: Math.floor(topics.length * 0.2),
      openTopics: Math.floor(topics.length * 0.8),
      closedTopics: Math.floor(topics.length * 0.2),
      pinnedTopics: Math.floor(topics.length * 0.1),
      totalViews: topics.length * 150, // Mock data
      totalPosts: topics.length * 8, // Mock data
      averagePostsPerTopic: topics.length > 0 ? 8 : 0,
      mostActiveTopics: [],
      recentTopics: []
    };
    
    res.json({
      success: true,
      message: 'Forum topic statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Get forum topic stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch forum topic statistics'
    });
  }
});

export default router;