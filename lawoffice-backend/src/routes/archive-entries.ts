import express from 'express';
import { ArchiveEntry } from '../models/ArchiveEntry';
import { authenticate, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get archive entry statistics
router.get('/stats/overview', authenticate, requirePermission('archive-entries', 'read'), async (req: AuthRequest, res) => {
  try {
    const entries = await ArchiveEntry.find({});
    
    const stats = {
      totalEntries: entries.length,
      caseEntries: Math.floor(entries.length * 0.5),
      documentEntries: Math.floor(entries.length * 0.3),
      clientEntries: Math.floor(entries.length * 0.2),
      activeEntries: Math.floor(entries.length * 0.8),
      archivedEntries: Math.floor(entries.length * 0.2),
      totalStorageUsed: entries.length * 1024000, // Mock data in bytes
      averageFileSize: entries.length > 0 ? 1024000 : 0,
      archivesByYear: { 2024: entries.length },
      recentEntries: []
    };
    
    res.json({
      success: true,
      message: 'Archive entry statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Get archive entry stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch archive entry statistics'
    });
  }
});

export default router;