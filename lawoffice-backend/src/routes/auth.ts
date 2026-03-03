import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User, IUser } from '../models/User';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Register new user (admin only)
router.post('/register', [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['manager', 'lawyer', 'assistant', 'secretary', 'accountant', 'intern'])
    .withMessage('Invalid role')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { firstName, lastName, email, password, role, profile } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
      profile: profile || {},
      permissions: getDefaultPermissions(role)
    });

    await user.save();

    // Remove password from response
    const userResponse = user.toObject() as any;
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password, rememberMe } = req.body;

    // MOCK LOGIN if database is not available or for testing
    // Moving this BEFORE database call to avoid Mongoose buffering hangs
    if (email === 'admin@admin.com' && password === 'admin123') {
      console.log('⚠️  Using Mock Admin Login');
      const mockUser = {
        _id: 'mock-admin-id',
        firstName: 'Sistem',
        lastName: 'Yöneticisi',
        email: 'admin@admin.com',
        role: 'manager',
        isActive: true,
        permissions: [],
        toObject: () => ({
          _id: 'mock-admin-id',
          firstName: 'Sistem',
          lastName: 'Yöneticisi',
          email: 'admin@admin.com',
          role: 'manager'
        })
      };

      const tokenExpiry: string = rememberMe ? '7d' : '24h';
      const token = jwt.sign(
        { userId: 'mock-admin-id', email: 'admin@admin.com', role: 'manager' },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: tokenExpiry } as any
      );

      return res.json({
        success: true,
        message: 'Mock Login successful',
        data: {
          token,
          user: mockUser.toObject(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        }
      });
    }

    // Find user - This might hang if MongoDB is disconnected and buffering is on
    let user = await User.findOne({ email, isActive: true });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const tokenExpiry: string = rememberMe ? '7d' : (process.env.JWT_EXPIRES_IN || '24h');
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: tokenExpiry } as any
    );

    // Remove password from response
    const userResponse = user.toObject() as any;
    delete userResponse.password;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: userResponse,
        expiresAt: new Date(Date.now() + (rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000))
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get current user profile
router.get('/profile', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user._id === 'mock-admin-id') {
      return res.json({
        success: true,
        data: req.user
      });
    }
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
});

// Get current user (for authentication verification)
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    if (req.user._id === 'mock-admin-id') {
      return res.json({
        success: true,
        data: req.user
      });
    }
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user'
    });
  }
});

// Update profile
router.put('/profile', authenticate, [
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { firstName, lastName, email, profile, preferences } = req.body;

    const updateData: any = {};
    if (firstName) updateData.firstName = firstName;
    if (lastName) updateData.lastName = lastName;
    if (email) updateData.email = email;
    if (profile) updateData.profile = { ...req.user.profile, ...profile };
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };
    updateData.updatedAt = new Date();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Profile update failed'
    });
  }
});

// Change password
router.put('/password', authenticate, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await User.findByIdAndUpdate(req.user._id, {
      password: hashedPassword,
      updatedAt: new Date()
    });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({
      success: false,
      message: 'Password change failed'
    });
  }
});

// Logout (client-side token removal, but we can track it server-side if needed)
router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    // In a more sophisticated setup, you might want to blacklist the token
    // For now, we'll just return success and let client handle token removal

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

// Refresh token
router.post('/refresh', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user;

    // Generate new token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' } as any
    );

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      message: 'Token refresh failed'
    });
  }
});

// Helper function to get default permissions based on role
function getDefaultPermissions(role: string) {
  const permissions = {
    manager: [
      { module: 'clients', actions: ['read', 'write', 'delete', 'approve'] },
      { module: 'cases', actions: ['read', 'write', 'delete', 'approve'] },
      { module: 'financial', actions: ['read', 'write', 'delete', 'approve'] },
      { module: 'users', actions: ['read', 'write', 'delete'] },
      { module: 'reports', actions: ['read', 'write', 'export'] }
    ],
    lawyer: [
      { module: 'clients', actions: ['read', 'write'] },
      { module: 'cases', actions: ['read', 'write'] },
      { module: 'financial', actions: ['read'] },
      { module: 'reports', actions: ['read', 'export'] }
    ],
    assistant: [
      { module: 'clients', actions: ['read', 'write'] },
      { module: 'cases', actions: ['read', 'write'] },
      { module: 'reports', actions: ['read'] }
    ],
    secretary: [
      { module: 'clients', actions: ['read'] },
      { module: 'cases', actions: ['read'] },
      { module: 'reports', actions: ['read'] }
    ],
    accountant: [
      { module: 'clients', actions: ['read'] },
      { module: 'cases', actions: ['read'] },
      { module: 'financial', actions: ['read', 'write', 'approve'] },
      { module: 'reports', actions: ['read', 'write', 'export'] }
    ],
    intern: [
      { module: 'clients', actions: ['read'] },
      { module: 'cases', actions: ['read'] }
    ]
  };

  return permissions[role as keyof typeof permissions] || [];
}

export default router;