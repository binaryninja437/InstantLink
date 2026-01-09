/**
 * User Routes
 * User profile and settings management
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/user/profile
 * Get current user profile with all details
 */
router.get('/profile', userController.getProfile);

/**
 * PUT /api/user/profile
 * Update user profile
 */
router.put('/profile', [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().isEmail().normalizeEmail()
], userController.updateProfile);

/**
 * PUT /api/user/password
 * Change password
 */
router.put('/password', [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
], userController.changePassword);

/**
 * GET /api/user/usage
 * Get usage statistics (DMs sent, contacts, etc.)
 */
router.get('/usage', userController.getUsage);

/**
 * GET /api/user/limits
 * Get current plan limits and remaining quota
 */
router.get('/limits', userController.getLimits);

/**
 * DELETE /api/user/account
 * Delete user account (soft delete or hard delete)
 */
router.delete('/account', [
  body('confirmEmail').isEmail().withMessage('Confirm your email to delete account')
], userController.deleteAccount);

module.exports = router;
