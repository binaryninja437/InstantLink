/**
 * Authentication Routes
 * Handles user registration, login, and Instagram OAuth
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// ===================
// Email/Password Auth
// ===================

/**
 * POST /api/auth/register
 * Register a new user with email/password
 */
router.post('/register', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').optional().trim().isLength({ min: 2, max: 100 })
], validate, authController.register);

/**
 * POST /api/auth/login
 * Login with email/password
 */
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
], validate, authController.login);

/**
 * POST /api/auth/logout
 * Logout current user (clear cookies)
 */
router.post('/logout', authController.logout);

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', authController.refreshToken);

// ===================
// Instagram OAuth
// ===================

/**
 * GET /api/auth/instagram
 * Get Instagram OAuth URL (redirect user here)
 */
router.get('/instagram', authenticate, authController.getInstagramAuthUrl);

/**
 * GET /api/auth/instagram/callback
 * Instagram OAuth callback - exchange code for token
 */
router.get('/instagram/callback', authController.instagramCallback);

/**
 * DELETE /api/auth/instagram/:accountId
 * Disconnect an Instagram account
 */
router.delete('/instagram/:accountId', authenticate, authController.disconnectInstagram);

// ===================
// Current User
// ===================

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;
