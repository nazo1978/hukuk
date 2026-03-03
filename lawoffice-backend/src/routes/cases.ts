import express from 'express';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import { Case } from '../models/Case';
import { Client } from '../models/Client';
import { User } from '../models/User';
import { authenticate, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all cases with pagination and filtering
router.get('/', authenticate, requirePermission('cases', 'read'), async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: any = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.legalType) {
      filter['caseType.legalType'] = req.query.legalType;
    }
    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    const [cases, totalCount] = await Promise.all([
      Case.find(filter)
        .populate('clientInfo.clientId', 'personalInfo corporateInfo type')
        .populate('assignedLawyers.lawyerId', 'firstName lastName profile.barNumber')
        .populate('createdBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Case.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      success: true,
      data: cases,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalCount,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get cases error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cases'
    });
  }
});

// Get case by ID
router.get('/:id', authenticate, requirePermission('cases', 'read'), async (req: AuthRequest, res) => {
  try {
    const caseItem = await Case.findById(req.params.id)
      .populate('clientInfo.clientId')
      .populate('assignedLawyers.lawyerId', 'firstName lastName profile.barNumber')
      .populate('createdBy', 'firstName lastName');

    if (!caseItem) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    res.json({
      success: true,
      data: caseItem
    });
  } catch (error) {
    console.error('Get case error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch case'
    });
  }
});

// Create new case
router.post('/', authenticate, requirePermission('cases', 'write'), [
  body('clientInfo.clientId').notEmpty().withMessage('Client is required'),
  body('caseType.subject').notEmpty().withMessage('Case subject is required'),
  body('caseType.legalType').isIn(['hukuk', 'ceza', 'idari']).withMessage('Invalid legal type')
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

    // Verify client exists
    const client = await Client.findById(req.body.clientInfo.clientId);
    if (!client) {
      return res.status(400).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Generate case number based on client and year
    const currentYear = new Date().getFullYear();

    // Find the last case for this specific client
    const lastClientCase = await Case.findOne(
      { 'clientInfo.clientId': req.body.clientInfo.clientId },
      {},
      { sort: { 'createdAt': -1 } }
    );

    let nextSequence = 1;
    if (lastClientCase && lastClientCase.caseNumber) {
      const parts = lastClientCase.caseNumber.split('/');
      if (parts.length === 2) {
        nextSequence = parseInt(parts[1]) + 1;
      }
    }

    // Use client's ID or a simpler numbering system
    const clientNumber = client.clientCode || client._id.toString().slice(-4);
    const caseNumber = `${clientNumber}/${nextSequence}`;

    const caseData = {
      ...req.body,
      caseNumber: caseNumber,
      colorCode: getCaseColorCode(req.body.caseType.legalType),
      createdBy: req.user._id,
      dateInfo: {
        ...req.body.dateInfo,
        lastUpdateDate: new Date()
      }
    };

    const newCase = new Case(caseData);
    await newCase.save();

    // Populate references
    await newCase.populate('clientInfo.clientId');
    await newCase.populate('assignedLawyers.lawyerId', 'firstName lastName profile.barNumber');
    await newCase.populate('createdBy', 'firstName lastName');

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.emit('case-created', {
      case: newCase,
      createdBy: req.user.firstName + ' ' + req.user.lastName
    });

    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: newCase
    });
  } catch (error) {
    console.error('Create case error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create case',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update case
router.put('/:id', authenticate, requirePermission('cases', 'write'), async (req: AuthRequest, res) => {
  try {
    const updateData = {
      ...req.body,
      lastModifiedBy: req.user._id,
      'dateInfo.lastUpdateDate': new Date()
    };

    const caseItem = await Case.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('clientInfo.clientId')
      .populate('assignedLawyers.lawyerId', 'firstName lastName profile.barNumber')
      .populate('createdBy lastModifiedBy', 'firstName lastName');

    if (!caseItem) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.emit('case-updated', {
      case: caseItem,
      updatedBy: req.user.firstName + ' ' + req.user.lastName
    });

    res.json({
      success: true,
      message: 'Case updated successfully',
      data: caseItem
    });
  } catch (error) {
    console.error('Update case error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update case'
    });
  }
});

// Delete case (soft delete by changing status)
router.delete('/:id', authenticate, requirePermission('cases', 'delete'), async (req: AuthRequest, res) => {
  try {
    const caseItem = await Case.findByIdAndUpdate(
      req.params.id,
      {
        status: 'archived',
        lastModifiedBy: req.user._id,
        'dateInfo.lastUpdateDate': new Date()
      },
      { new: true }
    );

    if (!caseItem) {
      return res.status(404).json({
        success: false,
        message: 'Case not found'
      });
    }

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.emit('case-archived', {
      caseId: caseItem._id,
      archivedBy: req.user.firstName + ' ' + req.user.lastName
    });

    res.json({
      success: true,
      message: 'Case archived successfully'
    });
  } catch (error) {
    console.error('Delete case error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to archive case'
    });
  }
});

// Get case statistics
router.get('/stats/overview', authenticate, requirePermission('cases', 'read'), async (req: AuthRequest, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database not connected');
    }

    const [
      totalCases,
      activeCases,
      hukukCases,
      cezaCases,
      idariCases,
      recentCases
    ] = await Promise.all([
      Case.countDocuments({}),
      Case.countDocuments({ status: 'active' }),
      Case.countDocuments({ 'caseType.legalType': 'hukuk' }),
      Case.countDocuments({ 'caseType.legalType': 'ceza' }),
      Case.countDocuments({ 'caseType.legalType': 'idari' }),
      Case.find({ status: 'active' })
        .populate('clientInfo.clientId', 'personalInfo corporateInfo type')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    res.json({
      success: true,
      data: {
        totalCases,
        activeCases,
        hukukCases,
        cezaCases,
        idariCases,
        recentCases
      }
    });
  } catch (error) {
    console.error('Get case stats error:', error);
    // FALLBACK for database-less mode
    res.json({
      success: true,
      data: {
        totalCases: 0,
        activeCases: 0,
        hukukCases: 0,
        cezaCases: 0,
        idariCases: 0,
        recentCases: []
      }
    });
  }
});

// Helper function to determine case color code
function getCaseColorCode(legalType: string): string {
  switch (legalType) {
    case 'hukuk':
      return 'green';
    case 'ceza':
      return 'red';
    case 'idari':
      return 'navy';
    default:
      return 'gray';
  }
}

export default router;