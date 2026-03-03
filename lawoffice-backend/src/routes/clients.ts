import express from 'express';
import mongoose from 'mongoose';
import { body, query, validationResult } from 'express-validator';
import { Client } from '../models/Client';
import { authenticate, authorize, requirePermission, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all clients with pagination and filtering
router.get('/', authenticate, requirePermission('clients', 'read'), [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('type').optional().isIn(['individual', 'corporate']).withMessage('Invalid client type'),
  query('status').optional().isIn(['active', 'inactive', 'archived']).withMessage('Invalid status')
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

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: any = {};
    if (req.query.searchTerm) {
      const searchRegex = new RegExp(req.query.searchTerm as string, 'i');
      filter.$or = [
        { 'personalInfo.fullName': searchRegex },
        { 'corporateInfo.companyName': searchRegex },
        { digitNumber: searchRegex },
        { clientCode: searchRegex }
      ];
    }
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.clientStatus = req.query.status;

    // Execute query with pagination
    const [clients, totalCount] = await Promise.all([
      Client.find(filter)
        .populate('createdBy', 'firstName lastName')
        .populate('powerOfAttorney.assignedLawyers.lawyerId', 'firstName lastName profile.barNumber')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Client.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      success: true,
      data: clients,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: totalCount,
        itemsPerPage: limit
      }
    });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch clients'
    });
  }
});

// Get client by ID
router.get('/:id', authenticate, requirePermission('clients', 'read'), async (req: AuthRequest, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('createdBy', 'firstName lastName')
      .populate('powerOfAttorney.assignedLawyers.lawyerId', 'firstName lastName profile.barNumber');

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch client'
    });
  }
});

// Create new client
router.post('/', authenticate, requirePermission('clients', 'write'), [
  body('type').isIn(['individual', 'corporate']).withMessage('Invalid client type'),
  body('personalInfo.firstName').if(body('type').equals('individual')).notEmpty()
    .withMessage('First name is required for individual clients'),
  body('personalInfo.lastName').if(body('type').equals('individual')).notEmpty()
    .withMessage('Last name is required for individual clients'),
  body('corporateInfo.companyName').if(body('type').equals('corporate')).notEmpty()
    .withMessage('Company name is required for corporate clients'),
  body('contactInfo.address.city').optional().notEmpty().withMessage('City cannot be empty')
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

    const clientData = {
      ...req.body,
      createdBy: req.user._id,
      clientType: req.body.clientType || req.body.type
    };

    // Generate full name for individual clients
    if (clientData.type === 'individual' && clientData.personalInfo) {
      if (clientData.personalInfo.firstName && clientData.personalInfo.lastName) {
        clientData.personalInfo.fullName = `${clientData.personalInfo.firstName} ${clientData.personalInfo.lastName}`;
      }
    }

    const client = new Client(clientData);
    await client.save();

    // Populate references
    await client.populate('createdBy', 'firstName lastName');

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.emit('client-created', {
      client: client,
      createdBy: req.user.firstName + ' ' + req.user.lastName
    });

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: client
    });
  } catch (error) {
    console.error('Create client error:', error);

    // Handle duplicate key errors
    if ((error as any).code === 11000) {
      const field = Object.keys((error as any).keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `A client with this ${field} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create client',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update client
router.put('/:id', authenticate, requirePermission('clients', 'write'), [
  body('type').optional().isIn(['individual', 'corporate']).withMessage('Invalid client type'),
  body('personalInfo.firstName').if(body('type').equals('individual')).optional().notEmpty()
    .withMessage('First name cannot be empty'),
  body('personalInfo.lastName').if(body('type').equals('individual')).optional().notEmpty()
    .withMessage('Last name cannot be empty'),
  body('corporateInfo.companyName').if(body('type').equals('corporate')).optional().notEmpty()
    .withMessage('Company name cannot be empty')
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

    const updateData = {
      ...req.body,
      lastModifiedBy: req.user._id,
      updatedAt: new Date()
    };

    // Generate full name for individual clients
    if (updateData.type === 'individual' && updateData.personalInfo) {
      if (updateData.personalInfo.firstName && updateData.personalInfo.lastName) {
        updateData.personalInfo.fullName = `${updateData.personalInfo.firstName} ${updateData.personalInfo.lastName}`;
      }
    }

    const client = await Client.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy lastModifiedBy', 'firstName lastName');

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.emit('client-updated', {
      client: client,
      updatedBy: req.user.firstName + ' ' + req.user.lastName
    });

    res.json({
      success: true,
      message: 'Client updated successfully',
      data: client
    });
  } catch (error) {
    console.error('Update client error:', error);

    // Handle duplicate key errors
    if ((error as any).code === 11000) {
      const field = Object.keys((error as any).keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `A client with this ${field} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update client'
    });
  }
});

// Delete client (soft delete by changing status)
router.delete('/:id', authenticate, requirePermission('clients', 'delete'), async (req: AuthRequest, res) => {
  try {
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      {
        clientStatus: 'archived',
        lastModifiedBy: req.user._id,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!client) {
      return res.status(404).json({
        success: false,
        message: 'Client not found'
      });
    }

    // Emit socket event for real-time updates
    const io = req.app.get('io');
    io.emit('client-archived', {
      clientId: client._id,
      archivedBy: req.user.firstName + ' ' + req.user.lastName
    });

    res.json({
      success: true,
      message: 'Client archived successfully'
    });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to archive client'
    });
  }
});

// Add power of attorney - temporarily disabled for debugging
// router.post('/:id/power-of-attorney', authenticate, requirePermission('clients', 'write'), [
//   body('vekaletId').notEmpty().withMessage('Vekalet ID is required'),
//   body('assignedLawyers').isArray({ min: 1 }).withMessage('At least one lawyer must be assigned'),
//   body('validity.hasExpiryDate').isBoolean().withMessage('Expiry date flag must be boolean')
// ], async (req: AuthRequest, res) => {
//   // Implementation temporarily disabled
// });

// Search clients
router.get('/search/advanced', authenticate, requirePermission('clients', 'read'), async (req: AuthRequest, res) => {
  try {
    res.json({
      success: true,
      message: 'Search endpoint - temporarily disabled for debugging',
      data: []
    });
  } catch (error) {
    console.error('Search clients error:', error);
    res.status(500).json({
      success: false,
      message: 'Search failed'
    });
  }
});

// Get client statistics
router.get('/stats/overview', authenticate, requirePermission('clients', 'read'), async (req: AuthRequest, res) => {
  try {
    // Check database connection
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database not connected');
    }

    const clients = await Client.find({ isArchived: false });

    const stats = {
      totalClients: clients.length,
      activeClients: clients.filter(c => c.clientStatus === 'active').length,
      individualClients: clients.filter(c => c.type === 'individual').length,
      corporateClients: clients.filter(c => c.type === 'corporate').length,
      inactiveClients: clients.filter(c => c.clientStatus === 'inactive').length,
      recentClients: clients
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(c => ({
          id: c._id,
          firstName: c.personalInfo?.firstName || c.corporateInfo?.companyName || 'N/A',
          lastName: c.personalInfo?.lastName || '',
          type: c.type,
          createdAt: c.createdAt
        }))
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get client stats error:', error);
    // FALLBACK for database-less mode
    res.json({
      success: true,
      data: {
        totalClients: 0,
        activeClients: 0,
        individualClients: 0,
        corporateClients: 0,
        inactiveClients: 0,
        recentClients: []
      }
    });
  }
});

export default router;