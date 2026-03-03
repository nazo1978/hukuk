import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { Execution, ExecutionType, ExecutionStage } from '../models/Execution';
import { authenticate, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all executions with pagination
router.get('/', authenticate, requirePermission('executions', 'read'), async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const filter: any = { isArchived: false };

    const [executions, totalCount] = await Promise.all([
      Execution.find(filter)
        .populate('clientInfo.clientId', 'personalInfo.fullName corporateInfo.companyName')
        .populate('assignedLawyers.lawyerId', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Execution.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: executions,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCount / limit),
        totalItems: totalCount,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get executions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch executions'
    });
  }
});

// Get execution by ID
router.get('/:id', authenticate, requirePermission('executions', 'read'), async (req: AuthRequest, res) => {
  try {
    const execution = await Execution.findById(req.params.id)
      .populate('clientInfo.clientId', 'personalInfo.fullName corporateInfo.companyName')
      .populate('assignedLawyers.lawyerId', 'firstName lastName');

    if (!execution) {
      return res.status(404).json({
        success: false,
        message: 'Execution not found'
      });
    }

    res.json({
      success: true,
      data: execution
    });
  } catch (error) {
    console.error('Get execution error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch execution'
    });
  }
});

// Create new execution
router.post('/', authenticate, requirePermission('executions', 'write'), [
  body('executionType').isIn(Object.values(ExecutionType)).withMessage('Invalid execution type'),
  body('clientInfo.clientId').isMongoId().withMessage('Valid client ID is required'),
  body('claimItems.principal').isFloat({ min: 0 }).withMessage('Principal amount must be positive')
], async (req: AuthRequest, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const executionData = {
      ...req.body,
      createdBy: req.user._id,
      currentStage: ExecutionStage.REQUEST,
      status: 'active'
    };

    const execution = new Execution(executionData);
    await execution.save();

    res.status(201).json({
      success: true,
      message: 'Execution created successfully',
      data: execution
    });
  } catch (error) {
    console.error('Create execution error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create execution'
    });
  }
});

// Get execution statistics
router.get('/stats/overview', authenticate, requirePermission('executions', 'read'), async (req: AuthRequest, res) => {
  try {
    const executions = await Execution.find({ isArchived: false });
    
    const stats = {
      totalExecutions: executions.length,
      activeExecutions: executions.filter(e => e.status === 'active').length,
      finalizedExecutions: executions.filter(e => e.status === 'finalized').length,
      completedExecutions: executions.filter(e => e.status === 'completed').length,
      
      // By type
      ordinaryExecutions: executions.filter(e => e.executionType === ExecutionType.ORDINARY).length,
      mortgageExecutions: executions.filter(e => e.executionType === ExecutionType.MORTGAGE_FORECLOSURE).length,
      
      // By stage
      requestStage: executions.filter(e => e.currentStage === ExecutionStage.REQUEST).length,
      paymentOrderStage: executions.filter(e => e.currentStage === ExecutionStage.PAYMENT_ORDER).length,
      
      // Financial
      totalClaimAmount: executions.reduce((sum, e) => sum + (e.claimItems?.totalAmount || 0), 0),
      
      // Recent executions
      recentExecutions: executions
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(e => ({
          id: e._id,
          executionNumber: e.executionNumber,
          executionType: e.executionType,
          status: e.status,
          currentStage: e.currentStage,
          createdAt: e.createdAt
        }))
    };
    
    res.json({
      success: true,
      message: 'Execution statistics retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('Get execution stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch execution statistics'
    });
  }
});

export default router;