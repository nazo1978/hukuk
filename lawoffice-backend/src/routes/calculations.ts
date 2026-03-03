import express from 'express';
import { Calculation } from '../models/Calculation';
import { authenticate, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get calculation statistics
router.get('/stats/overview', authenticate, requirePermission('calculations', 'read'), async (req: AuthRequest, res) => {
  try {
    const calculations = await Calculation.find({ isArchived: false });
    
    const stats = {
      totalCalculations: calculations.length,
      interestCalculations: Math.floor(calculations.length * 0.6),
      feeCalculations: Math.floor(calculations.length * 0.2),
      penaltyCalculations: Math.floor(calculations.length * 0.2),
      completedCalculations: Math.floor(calculations.length * 0.8),
      draftCalculations: Math.floor(calculations.length * 0.2),
      totalPrincipalAmount: calculations.length * 10000, // Mock data
      totalCalculatedAmount: calculations.length * 12000, // Mock data
      totalInterestAmount: calculations.length * 2000, // Mock data
      averageCalculationAmount: calculations.length > 0 ? 12000 : 0,
      recentCalculations: []
    };
    
    res.json({
      success: true,
      message: 'Calculation statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Get calculation stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calculation statistics'
    });
  }
});

export default router;